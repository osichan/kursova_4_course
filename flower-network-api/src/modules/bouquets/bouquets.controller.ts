import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { BouquetsService } from './bouquets.service';
import {
  CreateBouquetDto,
  UpdateBouquetDto,
  CreateBouquetItemDto,
  FilterBouquetsDto,
} from './dto';
import { BouquetEntity } from '../../common/entities';
import { Roles, UserRole } from '../../common';
import { RolesGuard } from '../../common/guards';

@ApiTags('bouquets')
@Controller('bouquets')
export class BouquetsController {
  constructor(private readonly bouquetsService: BouquetsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new bouquet (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Bouquet created successfully',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  create(@Body() createBouquetDto: CreateBouquetDto): Promise<BouquetEntity> {
    return this.bouquetsService.create(createBouquetDto);
  }

  @Get()
  @ApiOperation({
    summary:
      'Get all bouquets with search and filters (optionally including inactive)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of bouquets',
    type: [BouquetEntity],
  })
  findAll(
    @Query('includeInactive') includeInactive?: string,
    @Query() filters?: FilterBouquetsDto,
  ): Promise<BouquetEntity[]> {
    const shouldIncludeInactive = includeInactive === 'true';
    return this.bouquetsService.findAll(shouldIncludeInactive, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get bouquet by ID' })
  @ApiResponse({
    status: 200,
    description: 'Bouquet found',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 404, description: 'Bouquet not found' })
  findOne(@Param('id') id: string): Promise<BouquetEntity> {
    return this.bouquetsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update bouquet (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Bouquet updated successfully',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Bouquet not found' })
  update(
    @Param('id') id: string,
    @Body() updateBouquetDto: UpdateBouquetDto,
  ): Promise<BouquetEntity> {
    return this.bouquetsService.update(id, updateBouquetDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete bouquet (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Bouquet deleted successfully',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Bouquet not found' })
  remove(@Param('id') id: string): Promise<BouquetEntity> {
    return this.bouquetsService.remove(id);
  }

  @Post(':id/items')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add flower to bouquet (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Flower added to bouquet',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Bouquet not found' })
  addFlower(
    @Param('id') bouquetId: string,
    @Body() dto: CreateBouquetItemDto,
  ): Promise<BouquetEntity> {
    return this.bouquetsService.addFlower(
      bouquetId,
      dto.flowerId,
      dto.quantity,
    );
  }

  @Delete(':id/items/:itemId')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remove flower from bouquet (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Flower removed from bouquet',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Bouquet not found' })
  removeFlower(
    @Param('id') bouquetId: string,
    @Param('itemId') itemId: string,
  ): Promise<BouquetEntity> {
    return this.bouquetsService.removeFlower(bouquetId, itemId);
  }

  @Patch(':id/items/:itemId')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update flower quantity in bouquet (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Flower quantity updated',
    type: BouquetEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  updateFlowerQuantity(
    @Param('itemId') itemId: string,
    @Body() body: { quantity: number },
  ): Promise<BouquetEntity> {
    return this.bouquetsService.updateFlowerQuantity(itemId, body.quantity);
  }
}
