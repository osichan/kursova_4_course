import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PackagingOptionsService } from './packaging-options.service';
import {
  CreatePackagingOptionDto,
  UpdatePackagingOptionDto,
} from './dto';
import { PackagingOptionEntity } from '../../common/entities';
import { Roles, UserRole } from '../../common';
import { RolesGuard } from '../../common/guards';

@ApiTags('packaging-options')
@Controller('packaging-options')
export class PackagingOptionsController {
  constructor(
    private readonly packagingOptionsService: PackagingOptionsService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new packaging option (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Packaging option created successfully',
    type: PackagingOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  create(
    @Body() createPackagingOptionDto: CreatePackagingOptionDto,
  ): Promise<PackagingOptionEntity> {
    return this.packagingOptionsService.create(createPackagingOptionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all active packaging options' })
  @ApiResponse({
    status: 200,
    description: 'List of all active packaging options',
    type: [PackagingOptionEntity],
  })
  findAll(): Promise<PackagingOptionEntity[]> {
    return this.packagingOptionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get packaging option by ID' })
  @ApiResponse({
    status: 200,
    description: 'Packaging option found',
    type: PackagingOptionEntity,
  })
  @ApiResponse({ status: 404, description: 'Packaging option not found' })
  findOne(@Param('id') id: string): Promise<PackagingOptionEntity> {
    return this.packagingOptionsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update packaging option (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Packaging option updated successfully',
    type: PackagingOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Packaging option not found' })
  update(
    @Param('id') id: string,
    @Body() updatePackagingOptionDto: UpdatePackagingOptionDto,
  ): Promise<PackagingOptionEntity> {
    return this.packagingOptionsService.update(id, updatePackagingOptionDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete packaging option (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Packaging option deleted successfully',
    type: PackagingOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Packaging option not found' })
  remove(@Param('id') id: string): Promise<PackagingOptionEntity> {
    return this.packagingOptionsService.remove(id);
  }
}









