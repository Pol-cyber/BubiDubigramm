import {
  Controller,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { ImagesService } from './images.service';
import { AllowedMimeTypeValidator } from 'src/common/validators/file-type.validator';
import { FileInterceptor } from '@nestjs/platform-express';
import { Authorization } from 'src/common/decorators/autorization.decorator';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  @Authorization()
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async createImage(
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
    return this.imagesService.createImage(file);
  }
}
