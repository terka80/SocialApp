import { FriendRequestEnum } from './../../Common/enum/user.enum';
import { IFriendRequest } from './../../Common/interface/friendRequest.interface';
import { AcceptFriendRequestDto, SendFriendRequestDto } from './dto/user.dto';
import { IUser } from "./../../Common/interface/user.interface";
import { IFile } from "./../../Common/types/multer.types";
import {
  cloudService,
  CloudService,
} from "./../../Common/service/cloud.service";
import {
  cacheService,
  CacheService,
} from "./../../Common/service/cache.service";
import { ConflictException, NotFoundException } from "./../../Common/exception/domain.exception";
import { ACCESS_TOKEN_EXPIRES_IN } from "./../../config";
import { HUser } from "./../../DB/model/user.model";
import {
  jWTpayloadtype,
  tokenService,
  TokenService,
} from "./../../Common/service/token.service";
import { logoutEnum } from "./../../Common/enum/security.enum";
import { FriendRequestRepository, UserRepository } from "../../Common/repository";


export class UserService {
  private readonly tokenService: TokenService;
  private readonly userRepository: UserRepository;
  private readonly cacheService: CacheService;
  private readonly cloudService: CloudService;
  private readonly friendRequestRepository: FriendRequestRepository;
  constructor() {
    this.tokenService = tokenService;
    this.userRepository = new UserRepository();
    this.friendRequestRepository = new FriendRequestRepository();
    this.cacheService = cacheService;
    this.cloudService = cloudService;
  }
  async profile(user: HUser): Promise<IUser> {
    await user.populate([{ path: 'friends' }])
    return user.toJSON()
  }
  async profileImage(file: IFile, user: HUser): Promise<IUser> {
    const oldImage = user.image
    const { Key } = await this.cloudService.uploadLargeAsset({
      file,
      folder: `User/${user._id.toString()}/profile`,
    });
    user.image = Key as string
    await user.save();
    if (oldImage?.length) {
      await this.cloudService.deleteAsset({ Key: oldImage })
    }
    await this.cloudService.deleteFolderByPrefix({ Prefix: `User/${user._id.toString()}/profile` })
    return user.toJSON();
  }
  async profileCoverImages(files: IFile[], user: HUser): Promise<IUser> {
    const oldCover = user.coverImage
    user.coverImage = await this.cloudService.uploadAssets({
      files,
      folder: `User/${user._id.toString()}/profile/cover`,
    });
    await user.save();
    if (oldCover?.length) {
      await this.cloudService.deleteAssets({ Keys: oldCover })
    }
    return user.toJSON();
  }




  async rotateToken(payload: jWTpayloadtype, user: HUser, issuer: string) {
    const accessExpiresIn = (payload.iat + ACCESS_TOKEN_EXPIRES_IN) * 1000;
    const currentDate = Date.now() + 30 * 60000;

    if (currentDate < accessExpiresIn) {
      throw new ConflictException(
        "Sorry you can't create a new login credential while current access one is valid on  it's range time ",
      );
    }
    const data = await this.tokenService.createLoginCredentials({
      user,
      issuer,
    });
    await this.tokenService.createRevokeToken({ payload });
    return data;
  }

  async logout(
    payload: jWTpayloadtype,
    user: HUser,
    { action = logoutEnum.DEVICE }: { action: logoutEnum },
  ) {
    switch (action) {
      case logoutEnum.ALL:
        user.changeCredentialsTime = new Date();
        await user.save();
        await this.cacheService.deleteCache({
          key: await this.cacheService.keysCache({
            prefix: this.tokenService.userBaseRevokeTokenKey({
              userId: payload.sub,
            }),
          }),
        });
        break;

      default:
        await this.tokenService.createRevokeToken({ payload });
        break;
    }

    return;
  }
  async sendFriendRequest({ receiverId, note }: SendFriendRequestDto, user: HUser): Promise<IFriendRequest> {
    if (receiverId.toString() == user._id.toString()) {
      throw new ConflictException('You Cannot send friend request to your self')
    }
    const receiver = await this.userRepository.findOne({
      filter: { _id: receiverId }
    })
    if (!receiver) {
      throw new NotFoundException('Invalid receiver account')
    }
    const checkRequestDuplicate = await this.friendRequestRepository.findOne({
      filter: {
        senderId: { $in: [user._id, receiverId] },
        receiverId: { $in: [user._id, receiverId] }
      }
    })
    if (checkRequestDuplicate) {
      throw new ConflictException('Request already exist')
    }

    const request = await this.friendRequestRepository.create({
      data: {
        senderId: user._id,
        receiverId: receiver._id,
        note
      }
    })
    return request.toJSON()
  }


  async acceptFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
    const request = await this.friendRequestRepository.findOneAndUpdate({
      filter: {
        _id: friendRequestId,
        status: FriendRequestEnum.PENDING,
        receiverId: user._id
      },
      update: {
        status: FriendRequestEnum.ACCEPTED
      }
    })
    if (!request) {
      throw new NotFoundException('Invalid request ')
    }
    await Promise.all([
      this.userRepository.updateOne({
        filter: { _id: request.senderId },
        update: {
          $addToSet: { friends: request.receiverId }
        }
      }),
      this.userRepository.updateOne({
        filter: { _id: request.receiverId },
        update: {
          $addToSet: { friends: request.senderId }
        }
      })
    ])



    return request.toJSON()





  }

  async cancelFriendRequest({ friendRequestId }: AcceptFriendRequestDto, user: HUser): Promise<IFriendRequest> {
    const request = await this.friendRequestRepository.findOneAndDelete({
      filter: {
        _id: friendRequestId,
        status: FriendRequestEnum.PENDING,
        $or: [{ senderId: user._id }, { receiverId: user._id }]
      },
    })
    if (!request) {
      throw new NotFoundException('Invalid request ')
    }
    return request.toJSON()
  }






}

export const userService = new UserService();
