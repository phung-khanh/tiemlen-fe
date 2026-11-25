import type { NextPageWithLayout } from "../../components/layouts/types";
import StoreLayout from "../../components/layouts/StoreLayout";
import ProductCatalog from "../../features/products/ProductCatalog";

const ProductsPage: NextPageWithLayout = () => <ProductCatalog />;

ProductsPage.getLayout = (page) => <StoreLayout>{page}</StoreLayout>;

export default ProductsPage;
