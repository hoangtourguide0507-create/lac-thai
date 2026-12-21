import { Branch } from '../domain/models';
import branches from '../content/branches.json';
import brand from '../content/brand.json';

/** Edited from /admin (Chi nhánh) or src/content/branches.json. */
export const BRANCHES: Branch[] = branches as Branch[];

/** Edited from /admin (Thương hiệu) or src/content/brand.json. */
export const BRAND_INFO = brand;
