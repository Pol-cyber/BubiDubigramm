import {
  Controller,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { StickersService } from './stickers.service';
import { Authorization } from 'src/common/decorators/autorization.decorator';
import { Authorize } from 'src/common/decorators/autorize.decorator';
import { User } from '@prisma/client';
import { FileInterceptor } from '@nestjs/platform-express';
import { AllowedMimeTypeValidator } from 'src/common/validators/file-type.validator';

@Controller('stickers')
export class StickersController {
  constructor(private readonly stickersService: StickersService) {}

  @Authorization()
  @Get()
  async getStickers(@Authorize('id') userId: User['id']) {
    return this.stickersService.getStickers(userId);
  }

  @Authorization()
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createSticker(
    @Authorize('id') userId: User['id'],
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 5 * 1024 * 1024 }),
          new AllowedMimeTypeValidator({}),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.stickersService.createSticker(userId, file);
  }
}
