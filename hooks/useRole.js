const useActionRole = (auth, type, useRawModule = false) => {

    //conver lại type của be trả về theo type của mình thông qua props
    const conversionRules = {
        "quotes": "price_quote",
        "orders": "sales_product",
        "deliveries": "deliveryReceipt",
        "returned_goods": "returnSales",
        "customers": "client_customers",
        "client_contact": "client_contact",
        "client_status": "client_status",
        "client_group": "client_group",
        "suppliers": "suppliers",
        "contacts_suppliers": "contacts_suppliers",
        "suppliers_groups": "suppliers_groups",
        "material_category": "material_category",
        "materials": "materials",
        "category_products": "category_products",
        "products": "products",
        "staff": "personnel_staff",
        //   phần quyền ng dùng mà chỉ amdin mới sửa tọa axoas
        "department": "department",
        'purchases': "purchases",
        "purchase_order": "order",
        "position": "personnel_roles",
        "services": "servicev_voucher",
        "import": "import",
        "return_suppliers": 'returns',
        "warehouse": "warehouse",
        'warehouse_location': "warehouse_location",
        "transfer": "warehouseTransfer",
        "suggest_exporting": "production_warehouse",
        "purchase_products": "productsWarehouse",
        "purchase_internal": 'recall',
        "export_different": "exportToOther",
        "import_other": "importToOther",
        "inventory": "inventory",
        "other_payslips_coupon": "receipts",
        "other_payslips": "payment",
        "internal_plans": "internal_plan",
        "production_plans_fmrp": "production_plans_fmrp",
        "material_requests": "material_request"

        // Thêm các type ||  nameModel


    };
    if (!auth) {
        return { checkDelete: false, checkEdit: false, checkAdd: false, checkExport: false, checkBrowser: false };
    }
    const convertedAuth = Object.entries(auth)?.map(([key, item]) => {
        const newModel = useRawModule
            ? item?.module
            : conversionRules[item?.module] || item?.module;
        return {
            key,
            ...item,
            module: newModel
        };
    });

    let checkDelete = false;
    let checkEdit = false;
    let checkAdd = false;
    let checkExport = false;
    let checkBrowser = false;
    for (const x of convertedAuth) {
        if (x?.module == type) {
            if (x?.is_delete == 1) {
                checkDelete = true;
            }
            if (x?.is_edit == 1) {
                checkEdit = true;
            }
            if (x?.is_create == 1) {
                checkAdd = true;
            }
            if (x?.is_export == 1) {
                checkExport = true;
            }
            if (x?.is_agree == 1) {
                checkBrowser = true;
            }
        }
    }
    return { checkDelete, checkEdit, checkAdd, checkExport, checkBrowser };


    //     const checkDelete = convertedAuth.some(x => x?.module == type && x?.is_delete == 1);

    //     const checkEdit = convertedAuth.some(x => x?.module == type && x?.is_edit == 1);

    //     const checkAdd = convertedAuth.some(x => x?.module == type && x?.is_create == 1);

    //     const checkExport = convertedAuth.some(x => x?.module == type && x?.is_export == 1);

    //     const checkBrowser = convertedAuth.some(x => x?.module == type && x?.is_agree == 1);


    //     return { checkDelete, checkEdit, checkAdd, checkExport, checkBrowser };


}
export default useActionRole