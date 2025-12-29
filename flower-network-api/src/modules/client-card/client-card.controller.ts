import {
  Controller,
  UseGuards,
  Get,
  Param,
  Patch,
  Post,
  Body,
  Query,
} from '@nestjs/common';
import { RolesGuard } from '../../common/guards';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { ClientCardService } from './client-card.service';
import { ClientCardEntity } from '../../common/entities';
import {
  UpdateClientCardDto,
  AddBonusDto,
  UseBonusDto,
  FilterClientCardsDto,
} from './dto';
import { Roles, UserRole, GetUser } from '../../common';

@UseGuards(AuthGuard('jwt'), RolesGuard)
@ApiTags('client-card')
@ApiBearerAuth()
@Controller('client-card')
export class ClientCardController {
  constructor(private readonly clientCardService: ClientCardService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user client card' })
  @ApiResponse({
    status: 200,
    description: 'Current user client card',
    type: ClientCardEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Client card not found' })
  getMyCard(@GetUser('sub') userId: string): Promise<ClientCardEntity> {
    return this.clientCardService.getByUserId(userId);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({
    summary: 'Get all client cards with search and filters (Admin only)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all client cards',
    type: [ClientCardEntity],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  list(@Query() filters?: FilterClientCardsDto): Promise<ClientCardEntity[]> {
    return this.clientCardService.list(filters);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get client card by ID (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Client card found',
    type: ClientCardEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Client card not found' })
  getById(@Param('id') id: string): Promise<ClientCardEntity> {
    return this.clientCardService.getById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Update client card (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Client card updated',
    type: ClientCardEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Client card not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateClientCardDto,
  ): Promise<ClientCardEntity> {
    return this.clientCardService.update(id, dto);
  }

  @Post(':id/add-bonus')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Add bonus to client card (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Bonus added successfully',
    type: ClientCardEntity,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Client card not found' })
  addBonus(
    @Param('id') id: string,
    @Body() dto: AddBonusDto,
  ): Promise<ClientCardEntity> {
    return this.clientCardService.addBonus(id, dto);
  }

  @Post(':id/use-bonus')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Use bonus from client card (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Bonus used successfully',
    type: ClientCardEntity,
  })
  @ApiResponse({ status: 400, description: 'Insufficient bonus balance' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Client card not found' })
  useBonus(
    @Param('id') id: string,
    @Body() dto: UseBonusDto,
  ): Promise<ClientCardEntity> {
    return this.clientCardService.useBonus(id, dto);
  }
}
