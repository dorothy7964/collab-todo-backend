import { AuthUser } from '@/auth/auth-user.decorator';
import { User } from '@/user/entities/user.entity';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { CategoryService } from './category.service';
import { CategoryInput, CategoryOutput } from './dtos/category.dto';
import {
  CreateCategoryInput,
  CreateCategoryOutput,
} from './dtos/create-category.dto';
import {
  DeleteCategoryInput,
  DeleteCategoryOutput,
} from './dtos/delete-category.dto';
import {
  GetCategoriesInput,
  GetCategoriesOutput,
} from './dtos/get-categories.dto';
import {
  UpdateCategoryInput,
  UpdateCategoryOutput,
} from './dtos/update-category.dto';
import { Category } from './entities/category.entity';
import { Role } from '@/auth/role.decorator';

@Resolver(() => Category)
export class CategoryResolver {
  constructor(private readonly categoryService: CategoryService) {}

  // 카테고리 상세조회
  @Role(['USER'])
  @Query(() => CategoryOutput)
  category(
    @AuthUser() authUser: User,
    @Args('input') categoryInput: CategoryInput,
  ): Promise<CategoryOutput> {
    return this.categoryService.getCategory(authUser, categoryInput);
  }

  // 카테고리 목록조회
  @Role(['USER'])
  @Query(() => GetCategoriesOutput)
  getCategories(
    @AuthUser() authUser: User,
    @Args('input') getCategoriesInput: GetCategoriesInput,
  ): Promise<GetCategoriesOutput> {
    return this.categoryService.getCategories(authUser, getCategoriesInput);
  }

  // 카테고리 생성
  @Role(['USER'])
  @Mutation(() => CreateCategoryOutput)
  async createCategory(
    @AuthUser() authUser: User,
    @Args('input') createCategoryInput: CreateCategoryInput,
  ): Promise<CreateCategoryOutput> {
    return this.categoryService.createCategory(authUser, createCategoryInput);
  }

  // 카테고리 수정
  @Role(['USER'])
  @Mutation(() => UpdateCategoryOutput)
  async updateCategory(
    @AuthUser() authUser: User,
    @Args('input') updateCategoryInput: UpdateCategoryInput,
  ): Promise<UpdateCategoryOutput> {
    return this.categoryService.updateCategory(authUser, updateCategoryInput);
  }

  // 카테고리 삭제 (Hard Delete)
  @Role(['USER'])
  @Mutation(() => DeleteCategoryOutput)
  async deleteCategory(
    @AuthUser() user: User,
    @Args('input') deleteCategoryInput: DeleteCategoryInput,
  ): Promise<DeleteCategoryOutput> {
    return this.categoryService.deleteCategory(user, deleteCategoryInput);
  }
}
