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
import { DeliveryOptionsService } from './delivery-options.service';
import {
  CreateDeliveryOptionDto,
  UpdateDeliveryOptionDto,
} from './dto';
import { DeliveryOptionEntity } from '../../common/entities';
import { Roles, UserRole } from '../../common';
import { RolesGuard } from '../../common/guards';

@ApiTags('delivery-options')
@Controller('delivery-options')
export class DeliveryOptionsController {
  constructor(
    private readonly deliveryOptionsService: DeliveryOptionsService,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new delivery option (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Delivery option created successfully',
    type: DeliveryOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  create(
    @Body() createDeliveryOptionDto: CreateDeliveryOptionDto,
  ): Promise<DeliveryOptionEntity> {
    return this.deliveryOptionsService.create(createDeliveryOptionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all active delivery options' })
  @ApiResponse({
    status: 200,
    description: 'List of all active delivery options',
    type: [DeliveryOptionEntity],
  })
  findAll(): Promise<DeliveryOptionEntity[]> {
    return this.deliveryOptionsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get delivery option by ID' })
  @ApiResponse({
    status: 200,
    description: 'Delivery option found',
    type: DeliveryOptionEntity,
  })
  @ApiResponse({ status: 404, description: 'Delivery option not found' })
  findOne(@Param('id') id: string): Promise<DeliveryOptionEntity> {
    return this.deliveryOptionsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update delivery option (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Delivery option updated successfully',
    type: DeliveryOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Delivery option not found' })
  update(
    @Param('id') id: string,
    @Body() updateDeliveryOptionDto: UpdateDeliveryOptionDto,
  ): Promise<DeliveryOptionEntity> {
    return this.deliveryOptionsService.update(id, updateDeliveryOptionDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete delivery option (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Delivery option deleted successfully',
    type: DeliveryOptionEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Delivery option not found' })
  remove(@Param('id') id: string): Promise<DeliveryOptionEntity> {
    return this.deliveryOptionsService.remove(id);
  }
}









