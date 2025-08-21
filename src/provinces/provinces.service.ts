import { Injectable, NotFoundException, BadRequestException, forwardRef, Inject } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProvinceDto } from './dto/create-province.dto';
import { UpdateProvinceDto } from './dto/update-province.dto';
import { CartService } from 'src/cart/cart.service';

@Injectable()
export class ProvincesService {
   constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => CartService))
    private readonly cartService: CartService,
  ) {}

  async create(dto: CreateProvinceDto) {
    return this.prisma.province.create({ data: dto });
  }

  async findAll(params: {
    page?: number;
    pageSize?: number;
    search?: string;
    sort?: 'name' | 'shippingCost' | 'id';
    order?: 'asc' | 'desc';
  }) {
    const {
      page = 1,
      pageSize = 25,
      search = '',
      sort = 'id',
      order = 'asc',
    } = params;

    const where = search
  ? { name: { contains: search } } 
  : {};

    const [items, total] = await this.prisma.$transaction([
      this.prisma.province.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.province.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    };
  }

  async findOne(id: number) {
    const province = await this.prisma.province.findUnique({ where: { id } });
    if (!province) throw new NotFoundException('Province not found');
    return province;
  }

async update(id: number, dto: UpdateProvinceDto) {
    const province = await this.findOne(id);

    const updatedProvince = await this.prisma.province.update({
      where: { id },
      data: dto,
    });

    // Si se actualiza el costo de envío, recalculamos carritos pendientes
    if (dto.shippingCost !== undefined) {
      const cartsToUpdate = await this.prisma.cart.findMany({
        where: {
          delivery: {
            is: {
              address: {
                is: { provinceId: id },
              },
            },
          },
          status: 'PENDING',
        },
        select: { id: true },
      });

      for (const cart of cartsToUpdate) {
        await this.cartService.recalculateTotal(cart.id);
      }
    }
    return updatedProvince;
  }


  async remove(id: number) {
    const province = await this.findOne(id);
    const cartsWithProvince = await this.prisma.cart.findMany({
      where: {
        delivery: {
          is: {
            address: {
              is: { provinceId: id },
            },
          },
        },
        status: 'PENDING',
      },
      select: { id: true },
    });
    if (cartsWithProvince.length > 0) {
      throw new BadRequestException(
        'No se puede eliminar la provincia porque hay carritos pendientes asociados',
      );
    }

    await this.prisma.province.delete({ where: { id } });
    return { ok: true };
  }
}