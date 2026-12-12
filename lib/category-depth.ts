/**
 * Categories nest at most three levels deep (root → child → grandchild).
 * The admin list API and the storefront only load three levels, so a deeper
 * category would exist in the database but be invisible and unmanageable.
 */
export const MAX_CATEGORY_LEVEL = 3;

export const CATEGORY_DEPTH_ERROR = `Danh mục chỉ hỗ trợ tối đa ${MAX_CATEGORY_LEVEL} cấp`;
