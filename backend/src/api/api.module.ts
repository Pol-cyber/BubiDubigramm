import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { MessagesModule } from './messages/messages.module';
import { ChatsModule } from './chats/chats.module';
import { StickersModule } from './stickers/stickers.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { UPLOADS_ROOT } from 'src/utils/uploads-path.util';
import { ImagesModule } from './images/images.module';

@Module({
  imports: [
    AuthModule,
    UserModule,
    ChatsModule,
    MessagesModule,
    StickersModule,
    ServeStaticModule.forRoot({
      rootPath: UPLOADS_ROOT,
      serveRoot: '/uploads',
    }),
    ImagesModule,
  ],
})
export class ApiModule {}
