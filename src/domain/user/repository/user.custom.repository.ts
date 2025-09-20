import { EntityRepository } from '@mikro-orm/postgresql';
import { User } from '../domain/user.entity';

export class UserCustomRepository extends EntityRepository<User> {}
