import { IFile } from './../types/multer.types';
import { BadRequestException } from "./../exception/domain.exception";
import { randomUUID } from "node:crypto";
import {
  AWS_ACCESS_KEY_ID,
  AWS_REGION,
  AWS_ACCESS_SECRET_KEY,
  APPLICATION_NAME,
  AWS_BUCKET_NAME,
  AWS_EXPIRES_IN,
} from "./../../config";
import {
  CompleteMultipartUploadCommandOutput,
  DeleteObjectCommand,
  DeleteObjectCommandOutput,
  DeleteObjectsCommand,
  DeleteObjectsCommandOutput,
  GetObjectAclCommandOutput,
  GetObjectCommand,
  GetObjectCommandOutput,
  ListObjectsV2Command,
  ListObjectsV2CommandOutput,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { Progress, Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class CloudService {
  private cloudClient: S3Client;
  constructor() {
    this.cloudClient = new S3Client({
      region: AWS_REGION,
      credentials: {
        accessKeyId: AWS_ACCESS_KEY_ID,
        secretAccessKey: AWS_ACCESS_SECRET_KEY,
      },
    });
  }
  private generateKey({
    path = "public",
    file,
  }: {
    path?: string;
    file: IFile;
  }) {
    return `${APPLICATION_NAME}/${path}/${randomUUID()}_${file.originalname}`;
  }
  async createPreSignerUploadAssetLink({
    Bucket = AWS_BUCKET_NAME,
    ContentType,
    path = "public",
    OriginalName,
    expiresIn = AWS_EXPIRES_IN,
  }: {
    path?: string;
    Bucket?: string;
    ContentType: string;
    OriginalName: string;
    expiresIn?: number;
  }): Promise<{ url: string; Key: string }> {
    const command = new PutObjectCommand({
      Bucket,
      Key: this.generateKey({
        path,
        file: { originalname: OriginalName } as IFile,
      }),
      ContentType,
    });
    if (!command.input.Key) {
      throw new BadRequestException("fail to upload this asset ");
    }

    const url = await getSignedUrl(this.cloudClient, command, { expiresIn });

    return { url, Key: command.input.Key };
  }
  async uploadAsset({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    file,
    folder = "public",
  }: {
    file: Express.Multer.File;
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
  }): Promise<string> {
    if (
      !AWS_ACCESS_KEY_ID ||
      !AWS_ACCESS_SECRET_KEY ||
      !AWS_REGION ||
      !Bucket
    ) {
      throw new BadRequestException("Cloud storage is not configured");
    }

    const Key = `${APPLICATION_NAME}/${folder}/${randomUUID()}_${file.originalname}`;
    const command = new PutObjectCommand({
      Bucket,
      Key,
      ACL,
      Body: file.buffer,
      ContentType: file.mimetype,
    });
    if (!command.input.Key) {
      throw new BadRequestException("fail to upload this asset ");
    }
    await this.cloudClient.send(command);

    return command.input.Key;
  }
  async uploadLargeAsset({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    file,
    folder = "public",
    partSize = 5,
  }: {
    file: IFile;
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    partSize?: number;
  }): Promise<CompleteMultipartUploadCommandOutput> {
    const Key = `${APPLICATION_NAME}/${folder}/${randomUUID()}_${file.originalname}`;
    const upload = new Upload({
      client: this.cloudClient,
      params: {
        Bucket,
        Key,
        ACL,
        Body: file.buffer,
        ContentType: file.mimetype,
      },
      partSize: partSize * 1024 * 1024,
    });
    upload.on("httpUploadProgress", (process: Progress) => {
      console.log(
        `FILE upload is ${((process.loaded as number) / (process.total as number)) * 100} %  `,
      );
    });
    return await upload.done();
  }

  async uploadAssets({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "public",
  }: {
    files: IFile[];
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
  }): Promise<string[]> {
    return await Promise.all(
      files.map((file) => this.uploadAsset({ file, ACL, Bucket, folder })),
    );
  }

  async uploadLargeAssets({
    Bucket = AWS_BUCKET_NAME,
    ACL = ObjectCannedACL.private,
    files,
    folder = "public",
    partSize = 5,
  }: {
    files: IFile[];
    folder?: string;
    Bucket?: string;
    ACL?: ObjectCannedACL;
    partSize?: number;
  }): Promise<string[]> {
    const result = await Promise.all(
      files.map((file) =>
        this.uploadLargeAsset({ file, ACL, Bucket, folder, partSize }),
      ),
    );
    return result.map((ele) => ele.Key) as string[];
  }

  async getAsset({
    Bucket = AWS_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise<GetObjectCommandOutput> {
    const command = new GetObjectCommand({
      Bucket,
      Key,
    });
    if (!command.input.Key) {
      throw new BadRequestException("fail to upload this asset ");
    }
    return await this.cloudClient.send(command);
  }
  async createPresignedFetchAssetLink({
    Bucket = AWS_BUCKET_NAME,
    Key,
    expiresIn = AWS_EXPIRES_IN,
    download = 'false',
    filename
  }: {
    Bucket?: string;
    Key: string;
    expiresIn?: number;
    download?:'true' |'false';
    filename?:string |undefined
  }): Promise<string> {
    const command = new GetObjectCommand({
      Bucket,
      Key,
      ResponseContentDisposition: download == 'true' ?`attachment ; filename =" ${filename}"`:undefined
    });

    return await getSignedUrl(this.cloudClient, command, { expiresIn });
  }

  async deleteAsset({
    Bucket = AWS_BUCKET_NAME,
    Key,
  }: {
    Bucket?: string;
    Key: string;
  }): Promise<DeleteObjectCommandOutput> {
    const command = new DeleteObjectCommand({
      Bucket,
      Key,
    });

    return await this.cloudClient.send(command);
  }
  async deleteAssets({
    Bucket = AWS_BUCKET_NAME,
    Keys,
  }: {
    Bucket?: string;
    Keys: string[];
  }): Promise<DeleteObjectsCommandOutput> {
    const command = new DeleteObjectsCommand({
      Bucket,
      Delete: {
        Objects: Keys.map((key) => {
          return { Key: key };
        }),
      },
    });

    return await this.cloudClient.send(command);
  }

  async listFolderDirs({
    Bucket = AWS_BUCKET_NAME,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<ListObjectsV2CommandOutput> {
    const command = new ListObjectsV2Command({
      Bucket,
      Prefix: `${APPLICATION_NAME}/${Prefix}`,
    });

    return await this.cloudClient.send(command);
  }

  async deleteFolderByPrefix({
    Bucket = AWS_BUCKET_NAME,
    Prefix,
  }: {
    Bucket?: string;
    Prefix: string;
  }): Promise<DeleteObjectCommandOutput> {
    const { Contents } = await this.listFolderDirs({ Bucket, Prefix });
    const Keys = Contents?.map((ele) => ele.Key as string) || [];
    return await this.deleteAssets({ Keys, Bucket });
  }
}

export const cloudService = new CloudService();
