const API_BASE_URL = 'http://localhost:8000';

const getImageUrl = (photoPath) => {
    if (!photoPath) return null;
    if (photoPath.startsWith('http')) return photoPath;
    
    const cleanPath = photoPath.startsWith('/') ? photoPath.substring(1) : photoPath;
    return `${API_BASE_URL}/${cleanPath}`;
};

const mapApiProductToAppProduct = (p) => ({
    id: p.article,
    article: p.article,
    name: p.product_name,
    category: p.category,
    description: p.description,
    manufacturer: p.manufacturer,
    supplier: p.supplier,
    price: p.price,
    unit: p.unit,
    stock: p.count,
    discount: p.sale,
    image: getImageUrl(p.photo)
});

const handleResponse = async (response) => {
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        const errorMessage = Array.isArray(errorData.detail) 
            ? errorData.detail[0].msg 
            : errorData.detail || errorData.message || 'Произошла ошибка API';
        throw new Error(errorMessage);
    }
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }
    return { success: true };
};

export const AuthAPI = {
    login: async (credentials) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        const data = await handleResponse(response);
        
        const user = {
            fullName: `${data.second_name} ${data.first_name[0]}.${data.third_name ? data.third_name[0] + '.' : ''}`.trim(),
            roleName: data.role.role_name,
            role: data.role.role_name,
        };
        
        return { 
            token: 'mock-jwt-token-from-real-api', 
            user: user
        };
    }
};

export const ProductsAPI = {
    getAll: async () => {
        const response = await fetch(`${API_BASE_URL}/products`);
        const data = await handleResponse(response);
        return data.map(p => ({
            id: p.article,
            article: p.article,
            name: p.product_name,
            category: p.category,
            description: p.description,
            manufacturer: p.manufacturer,
            supplier: p.supplier,
            price: p.price,
            unit: p.unit,
            stock: p.count,
            discount: p.sale,
            image: getImageUrl(p.photo)
        }));
    },
    getOne: async (article) => {
        const response = await fetch(`${API_BASE_URL}/products/${article}`);
        const productData = await handleResponse(response);
        return mapApiProductToAppProduct(productData);
    },
    uploadImage: async (file, oldFilePath = null) => {
        const formData = new FormData();
        formData.append('file', file);
        if (oldFilePath) {
            const oldPath = oldFilePath.includes(API_BASE_URL)
                ? new URL(oldFilePath).pathname
                : oldFilePath;
            formData.append('old_file_path', oldPath);
        }

        const response = await fetch(`${API_BASE_URL}/upload-image`, {
            method: 'POST',
            body: formData,
        });

        const result = await handleResponse(response);
        
        if (!result || !result.file_path) {
            throw new Error('API не вернул путь к загруженному файлу.');
        }
        
        return result.file_path; 
    },
    create: async (productData) => {
        const apiData = {
            product_name: productData.name,
            unit: productData.unit,
            price: Number(productData.price),
            supplier: productData.supplier,
            manufacturer: productData.manufacturer,
            category: productData.category,
            sale: Number(productData.discount),
            count: Number(productData.stock),
            description: productData.description,
            photo: productData.image,
            article: productData.article
        };
        const response = await fetch(`${API_BASE_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(apiData)
        });
        const newProduct = await handleResponse(response);
        return { success: true, id: newProduct.article };
    },
    update: async (article, productData) => {
        const apiData = {
            product_name: productData.name,
            unit: productData.unit,
            price: Number(productData.price),
            supplier: productData.supplier,
            manufacturer: productData.manufacturer,
            category: productData.category,
            sale: Number(productData.discount),
            count: Number(productData.stock),
            description: productData.description,
            photo: productData.image,
        };
        const response = await fetch(`${API_BASE_URL}/products/${article}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(apiData)
        });
        return handleResponse(response);
    },
    delete: async (article) => {
        const response = await fetch(`${API_BASE_URL}/products/${article}`, {
            method: 'DELETE'
        });
        return handleResponse(response);
    }
};

export const OrdersAPI = {
    getAll: async () => {
        const response = await fetch(`${API_BASE_URL}/orders`);
        const data = await handleResponse(response);
        return data.map(o => ({
            id: o.order_id,
            number: o.order_id,
            status: o.status,
            address: o.pickup_point_address,
            userId: o.user_id,
            clientName: o.user_full_name || 'Неизвестный клиент',
            orderDate: o.order_date,
            deliveryDate: o.delivery_date,
            pickupCode: o.pickup_code,
            items: o.items || []
        }));
    },
    create: async (orderData) => {
        const payload = {
            user_id: orderData.userId ? Number(orderData.userId) : null,
            order_date: orderData.orderDate,
            delivery_date: orderData.deliveryDate,
            pickup_point_address: orderData.address,
            status: orderData.status,
            pickup_code: Number(orderData.pickupCode),
            items: orderData.items.map(item => ({
                article: item.article,
                count: Number(item.count)
            }))
        };

        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const newOrder = await handleResponse(response);
        return { success: true, id: newOrder.order_id };
    },
    update: async (id, orderData) => {
        const payload = {
            user_id: orderData.userId ? Number(orderData.userId) : null,
            order_date: orderData.orderDate,
            delivery_date: orderData.deliveryDate,
            pickup_point_address: orderData.address,
            status: orderData.status,
            pickup_code: Number(orderData.pickupCode),
            items: orderData.items.map(item => ({
                article: item.article,
                count: Number(item.count)
            }))
        };

        const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return handleResponse(response);
    },
    delete: async (id) => {
        const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
            method: 'DELETE'
        });
        return handleResponse(response);
    }
};


export const DictionariesAPI = {
    getCategories: async () => {
        const response = await fetch(`${API_BASE_URL}/api/categories`);
        const data = await handleResponse(response);
        return data.map(item => item.category_name);
    },
    getManufacturers: async () => {
        const response = await fetch(`${API_BASE_URL}/api/manufactories`);
        const data = await handleResponse(response);
        return data.map(item => item.manufacture_name);
    },
    getSuppliers: async () => {
        const response = await fetch(`${API_BASE_URL}/api/suppliers`);
        const data = await handleResponse(response);
        return data.map(item => item.supplier_name);
    },
    // ---> ДОБАВЛЕНО: Загрузка наименований товаров
    getProductNames: async () => {
        const response = await fetch(`${API_BASE_URL}/api/product_names`);
        const data = await handleResponse(response);
        return data.map(item => item.product_name);
    },
    // ---> ДОБАВЛЕНО: Загрузка единиц измерения
    getUnits: async () => {
        const response = await fetch(`${API_BASE_URL}/api/units`);
        const data = await handleResponse(response);
        return data.map(item => item.unit_name);
    },
    getOrderStatuses: async () => {
        const response = await fetch(`${API_BASE_URL}/api/order_statuses`);
        const data = await handleResponse(response);
        return data.map(item => item.status);
    },
    getPickupPoints: async () => {
        const response = await fetch(`${API_BASE_URL}/api/pickup_points`);
        const data = await handleResponse(response);
        return data.map(item => item.address);
    },
    getUsers: async () => {
        const response = await fetch(`${API_BASE_URL}/users`);
        const data = await handleResponse(response);
        return data.map(u => ({
            id: u.user_id,
            fullName: `${u.second_name} ${u.first_name} ${u.third_name || ''}`.trim()
        }));
    }
};