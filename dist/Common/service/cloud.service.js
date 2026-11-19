"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloudService = exports.CloudService = void 0;
const domain_exception_1 = require("./../exception/domain.exception");
const node_crypto_1 = require("node:crypto");
const config_1 = require("./../../config");
const client_s3_1 = require("@aws-sdk/client-s3");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class CloudService {
    cloudClient;
    constructor() {
        this.cloudClient = new client_s3_1.S3Client({
            region: config_1.AWS_REGION,
            credentials: {
                accessKeyId: config_1.AWS_ACCESS_KEY_ID,
                secretAccessKey: config_1.AWS_ACCESS_SECRET_KEY,
            },
        });
    }
    generateKey({ path = "public", file, }) {
        return `${config_1.APPLICATION_NAME}/${path}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
    }
    async createPreSignerUploadAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, ContentType, path = "public", OriginalName, expiresIn = config_1.AWS_EXPIRES_IN, }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: this.generateKey({
                path,
                file: { originalname: OriginalName },
            }),
            ContentType,
        });
        if (!command.input.Key) {
            throw new domain_exception_1.BadRequestException("fail to upload this asset ");
        }
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClient, command, { expiresIn });
        return { url, Key: command.input.Key };
    }
    async uploadAsset({ Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, file, folder = "public", }) {
        if (!config_1.AWS_ACCESS_KEY_ID ||
            !config_1.AWS_ACCESS_SECRET_KEY ||
            !config_1.AWS_REGION ||
            !Bucket) {
            throw new domain_exception_1.BadRequestException("Cloud storage is not configured");
        }
        const Key = `${config_1.APPLICATION_NAME}/${folder}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key,
            ACL,
            Body: file.buffer,
            ContentType: file.mimetype,
        });
        if (!command.input.Key) {
            throw new domain_exception_1.BadRequestException("fail to upload this asset ");
        }
        await this.cloudClient.send(command);
        return command.input.Key;
    }
    async uploadLargeAsset({ Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, file, folder = "public", partSize = 5, }) {
        const Key = `${config_1.APPLICATION_NAME}/${folder}/${(0, node_crypto_1.randomUUID)()}_${file.originalname}`;
        const upload = new lib_storage_1.Upload({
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
        upload.on("httpUploadProgress", (process) => {
            console.log(`FILE upload is ${(process.loaded / process.total) * 100} %  `);
        });
        return await upload.done();
    }
    async uploadAssets({ Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, files, folder = "public", }) {
        return await Promise.all(files.map((file) => this.uploadAsset({ file, ACL, Bucket, folder })));
    }
    async uploadLargeAssets({ Bucket = config_1.AWS_BUCKET_NAME, ACL = client_s3_1.ObjectCannedACL.private, files, folder = "public", partSize = 5, }) {
        const result = await Promise.all(files.map((file) => this.uploadLargeAsset({ file, ACL, Bucket, folder, partSize })));
        return result.map((ele) => ele.Key);
    }
    async getAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key, }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
        });
        if (!command.input.Key) {
            throw new domain_exception_1.BadRequestException("fail to upload this asset ");
        }
        return await this.cloudClient.send(command);
    }
    async createPresignedFetchAssetLink({ Bucket = config_1.AWS_BUCKET_NAME, Key, expiresIn = config_1.AWS_EXPIRES_IN, download = 'false', filename }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket,
            Key,
            ResponseContentDisposition: download == 'true' ? `attachment ; filename =" ${filename}"` : undefined
        });
        return await (0, s3_request_presigner_1.getSignedUrl)(this.cloudClient, command, { expiresIn });
    }
    async deleteAsset({ Bucket = config_1.AWS_BUCKET_NAME, Key, }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket,
            Key,
        });
        return await this.cloudClient.send(command);
    }
    async deleteAssets({ Bucket = config_1.AWS_BUCKET_NAME, Keys, }) {
        const command = new client_s3_1.DeleteObjectsCommand({
            Bucket,
            Delete: {
                Objects: Keys.map((key) => {
                    return { Key: key };
                }),
            },
        });
        return await this.cloudClient.send(command);
    }
    async listFolderDirs({ Bucket = config_1.AWS_BUCKET_NAME, Prefix, }) {
        const command = new client_s3_1.ListObjectsV2Command({
            Bucket,
            Prefix: `${config_1.APPLICATION_NAME}/${Prefix}`,
        });
        return await this.cloudClient.send(command);
    }
    async deleteFolderByPrefix({ Bucket = config_1.AWS_BUCKET_NAME, Prefix, }) {
        const { Contents } = await this.listFolderDirs({ Bucket, Prefix });
        const Keys = Contents?.map((ele) => ele.Key) || [];
        return await this.deleteAssets({ Keys, Bucket });
    }
}
exports.CloudService = CloudService;
exports.cloudService = new CloudService();
