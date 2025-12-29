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
import { FlowersService } from './flowers.service';
import { CreateFlowerDto, UpdateFlowerDto, FilterFlowersDto } from './dto';
import { FlowerEntity } from '../../common/entities';
import { Roles, UserRole } from '../../common';
import { RolesGuard } from '../../common/guards';

@ApiTags('flowers')
@Controller('flowers')
export class FlowersController {
  constructor(private readonly flowersService: FlowersService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new flower (Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Flower created successfully',
    type: FlowerEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  create(@Body() createFlowerDto: CreateFlowerDto): Promise<FlowerEntity> {
    return this.flowersService.create(createFlowerDto);
  }

  @Get()
  @ApiOperation({
    summary:
      'Get all flowers with search and filters (optionally including inactive)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of flowers',
    type: [FlowerEntity],
  })
  findAll(
    @Query('includeInactive') includeInactive?: string,
    @Query() filters?: FilterFlowersDto,
  ): Promise<FlowerEntity[]> {
    const shouldIncludeInactive = includeInactive === 'true';
    return this.flowersService.findAll(shouldIncludeInactive, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get flower by ID' })
  @ApiResponse({
    status: 200,
    description: 'Flower found',
    type: FlowerEntity,
  })
  @ApiResponse({ status: 404, description: 'Flower not found' })
  findOne(@Param('id') id: string): Promise<FlowerEntity> {
    return this.flowersService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update flower (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Flower updated successfully',
    type: FlowerEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Flower not found' })
  update(
    @Param('id') id: string,
    @Body() updateFlowerDto: UpdateFlowerDto,
  ): Promise<FlowerEntity> {
    return this.flowersService.update(id, updateFlowerDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete flower (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Flower deleted successfully',
    type: FlowerEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Flower not found' })
  remove(@Param('id') id: string): Promise<FlowerEntity> {
    return this.flowersService.remove(id);
  }
}
