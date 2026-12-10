import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { MulterModule } from '@nestjs/platform-express';
import { ConfigModule, ConfigType } from '@nestjs/config';

import { SeedController } from './controllers/seed.controller';
import { ProductsController } from './controllers/products.controller';
import { UsersController } from './controllers/users.controller';
import { AuthController } from './controllers/auth.controller';
import { CategoriesController } from './controllers/categories.controller';
import { LocationsController } from './controllers/locations.controller';
import { FilesController } from './controllers/files.controller';

import { ProductsService } from './services/products.service';
import { CategoriesService } from './services/categories.service';
import { AuthService } from './services/auth.service';
import { UsersService } from './services/users.service';
import { SeedService } from './services/seed.service';
import { LocationsService } from './services/locations.service';

import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';

import { DatabaseModule } from '@db/database.module';

import config from './config/config';
import environments from './config/environments';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: environments[process.env.NODE_ENV || 'dev'] ?? environments.dev,
      load: [config],
      isGlobal: true,
    }),
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigType<typeof config>) => ({
        secret: configService.accessSecretKey,
      }),
      inject: [config.KEY],
    }),
    MulterModule.register({
      dest: './upload',
    }),
    DatabaseModule,
  ],
  controllers: [
    SeedController,
    ProductsController,
    UsersController,
    AuthController,
    CategoriesController,
    FilesController,
    LocationsController,
  ],
  providers: [
    SeedService,
    ProductsService,
    CategoriesService,
    AuthService,
    UsersService,
    LocationsService,
    LocalStrategy,
    JwtStrategy,
  ],
})
export class AppModule {}
