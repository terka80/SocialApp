import { FriendRequestModel } from './../../DB/model/friendRequest.model';
import { IFriendRequest } from './../interface/friendRequest.interface';
import { DataBaseRepository } from './base.repository';

export  class FriendRequestRepository extends DataBaseRepository<IFriendRequest> {
  constructor() {
    super(FriendRequestModel)
  }


}
