# MY API — loyiha tuzilishi va API hujjati

Ushbu hujjat loyiha kodi (`src/`, `mysite/`), lokal OpenAPI sxemasi (`drf-spectacular` / `/schema/`) hamda `https://django-project-api-production.up.railway.app/` manzili tekshiruvi asosida tuzildi.

## Jonli URL (`railway.app`) tekshiruv natijasi

- **Tekshirilgan manzillar:**
  - `https://django-project-api-production.up.railway.app/`
  - `https://django-project-api-production.up.railway.app/docs/`
  - `https://django-project-api-production.up.railway.app/schema/`
  - `https://django-project-api-production.up.railway.app/token/`
- **Amaldagi holat:** Tekshiruv vaqtida Railway serveri barcha so‘rovlarga **HTTP 502 Bad Gateway** (`{"status":"error","code":502,"message":"Application failed to respond"}`) javobini qaytardi (yoki read timeout yuz berdi).
- **Login tekshiruvi (`buzzy` / `1`):** Server `502` qaytargani sababli jonli muhitda `/token/` orqali JWT token olish va Swagger UI (`/docs/`) orqali so‘rovlarni sinab ko‘rish imkoni bo‘lmadi.
- **Ildiz (`/`) marshruti haqida:** Loyihaning `src/urls.py` faylida bo‘sh ildiz yo‘li (`""`) belgilanmagan. Ilova ishlab turgan holatda ham `/` manzili `404` qaytaradi; Swagger UI `/docs/` manzilida, OpenAPI sxemasi esa `/schema/` manzilida joylashgan (lokal testda tasdiqlangan: `GET / -> 404`, `GET /docs/ -> 200`, `GET /schema/ -> 200`).
- **Lokal tekshiruv:**
  - `manage.py check` — xatosiz (`0 silenced`).
  - `manage.py spectacular --validate` — OpenAPI 3.0.3 sxemasi muvaffaqiyatli generatsiya qilindi.
  - `manage.py test` — mavjud 11 ta testning barchasi muvaffaqiyatli o‘tdi.

---

## Loyiha tuzilishi

```text
django.API.project/
├── manage.py                     # Django CLI boshqaruv skripti
├── requirements.txt              # Python kutubxonalari (Django, DRF, SimpleJWT, drf-spectacular, Pillow, gunicorn, python-dotenv)
├── db.sqlite3                    # Lokal SQLite ma’lumotlar bazasi (.gitignore da)
├── .env                          # Muhit o‘zgaruvchilari (SECRET_KEY, DEBUG, ALLOWED_HOSTS; .gitignore da)
├── .gitignore                    # Git e’tiborsiz qoldiradigan fayllar
├── README.md                     # Loyiha haqida qisqa sarlavha
├── API.md                        # Loyiha tuzilishi va API hujjati (ushbu fayl)
├── src/                          # Asosiy Django konfiguratsiya paketi
│   ├── __init__.py
│   ├── settings.py               # Ilovalar, DRF, JWT, Swagger, DB va media sozlamalari
│   ├── urls.py                   # Root URL marshrutlari (admin, api, docs, schema, JWT)
│   ├── asgi.py                   # ASGI kirish nuqtasi
│   └── wsgi.py                   # WSGI kirish nuqtasi (gunicorn uchun)
└── mysite/                       # Restoran buyurtma tizimi ilovasi
    ├── __init__.py
    ├── apps.py                   # Ilova konfiguratsiyasi
    ├── models.py                 # Ma’lumotlar modellari: Category, Dish, Order, Order_Item, Card
    ├── serializer.py             # DRF serializerlar (ro‘yxatdan o‘tish, taom, buyurtma, karta)
    ├── permissions.py            # Ruxsatlar: IsOwner, IsRestaurantOwner
    ├── views.py                  # API viewlar (foydalanuvchi va admin endpointlari)
    ├── urls.py                   # /api/ ostidagi barcha marshrutlar
    ├── admin.py                  # Django admin panel registratsiyasi
    ├── tests.py                  # 11 ta unit va API test
    └── migrations/               # Ma’lumotlar bazasi migratsiyalari (0001 - 0004)
```

---

## Xizmat va hujjat manzillari

| Xizmat | Production (Railway) | Lokal |
|---|---|---|
| Swagger UI (Docs) | `https://django-project-api-production.up.railway.app/docs/` | `http://127.0.0.1:8000/docs/` |
| OpenAPI sxema (YAML) | `https://django-project-api-production.up.railway.app/schema/` | `http://127.0.0.1:8000/schema/` |
| API prefiksi | `https://django-project-api-production.up.railway.app/api/` | `http://127.0.0.1:8000/api/` |
| Django Admin | `https://django-project-api-production.up.railway.app/admin/` | `http://127.0.0.1:8000/admin/` |

OpenAPI metadata (`SPECTACULAR_SETTINGS`):
- **Title:** `MY API`
- **Version:** `1.0.0`
- **Description:** `MY API document`

---

## Autentifikatsiya (JWT)

DRF global sozlamasiga ko‘ra (`DEFAULT_AUTHENTICATION_CLASSES`, `DEFAULT_PERMISSION_CLASSES`) barcha endpointlar sukut bo‘yicha `JWTAuthentication` va `IsAuthenticated` talab qiladi.

Himoyalangan so‘rovlarda sarlavha (header):

```http
Authorization: Bearer <access_token>
```

JWT sozlamalari (`SIMPLE_JWT`):
- Access token muddati: **5 daqiqa**
- Refresh token muddati: **7 kun**
- `ROTATE_REFRESH_TOKENS`: `True`
- `BLACKLIST_AFTER_ROTATION`: `True`

| Metod | Yo‘l | Kirish | Vazifasi |
|---|---|---|---|
| `POST` | `/token/` | Ochiq | `{"username": "...", "password": "..."}` yuborib `access` va `refresh` token olish |
| `POST` | `/refresh-token/` | Ochiq | `{"refresh": "..."}` orqali yangi token juftligini olish |
| `POST` | `/verify-token/` | Ochiq | `{"token": "..."}` yaroqliligini tekshirish |
| `POST` | `/api/register/` | `AllowAny` | Yangi foydalanuvchi yaratish va token qaytarish |

`POST /api/register/` so‘rov tanasi:

```json
{
  "username": "string",
  "email": "user@example.com",
  "password": "string (min 8)",
  "confirm_password": "string"
}
```

Javob (`201 Created`):

```json
{
  "user": { "id": 1, "username": "string" },
  "access_token": "...",
  "refresh_token": "..."
}
```

---

## API endpointlari

### 1. Kategoriyalar va taomlar

| Metod | Yo‘l | Kirish | Izoh |
|---|---|---|---|
| `GET`, `POST` | `/api/categories/` | JWT (`IsAuthenticated`) | Kategoriyalar ro‘yxati (sahifalangan) yoki yangi kategoriya yaratish |
| `GET`, `POST` | `/api/categories/ListAPIView` | JWT (`IsAuthenticated`) | `/api/categories/` bilan bir xil view (eski marshrut) |
| `GET` | `/api/dishes/` | JWT (`IsAuthenticated`) | Faqat mavjud (`is_available=True`) taomlar ro‘yxati |
| `GET` | `/api/dishes/<int:pk>/` | JWT (`IsAuthenticated`) | Bitta mavjud taom tafsiloti |

**Query parametrlari:**
- `/api/categories/`: `type_name=<nom>`, `search=<matn>`, `ordering=...`, `page=<raqam>` (sahifa hajmi: `5`, max `50`).
- `/api/dishes/`: `category=<id>`, `min_price=<narx>`, `max_price=<narx>`, `search=<matn>` (`name`, `description`), `ordering=name|-name|price`, `page=<raqam>` (sahifa hajmi: `5`, max `50`).

---

### 2. Buyurtmalar

| Metod | Yo‘l | Kirish | Izoh |
|---|---|---|---|
| `GET`, `POST` | `/api/orders/` | JWT (`IsAuthenticated`) | Joriy foydalanuvchining buyurtmalari ro‘yxati yoki yangi buyurtma yaratish |
| `GET` | `/api/orders/<int:pk>/` | JWT (`IsAuthenticated`, `IsOwner`) | Buyurtma tafsiloti (`items` tarkibi bilan) |
| `POST` | `/api/orders/<int:pk>/cancel/` | JWT (`IsAuthenticated`) | `new` va to‘lanmagan buyurtmani `canceled` holatiga o‘tkazish |
| `POST` | `/api/orders/<int:order_id>/pay/<int:card_id>/` | JWT (`IsAuthenticated`, `IsOwner`) | Kartadan balans yechib to‘lash; muvaffaqiyatda `is_paid=True` va `status="ready"` |

Buyurtma yaratish (`POST /api/orders/`) so‘rov tanasi:

```json
{
  "items": [
    { "dish": 1, "quantity": 2 }
  ]
}
```

Buyurtmalar ro‘yxatida (`GET /api/orders/`): `status=<holat>`, `search=<matn>` (`status`, `user__username`), `ordering=id|status|time|total_price`, `page=<raqam>` qo‘llab-quvvatlanadi.

---

### 3. Kartalar

| Metod | Yo‘l | Kirish | Izoh |
|---|---|---|---|
| `GET`, `POST` | `/api/card/ListAPIView` | JWT (`IsAuthenticated`) | Foydalanuvchining kartalari ro‘yxati yoki yangi karta qo‘shish |
| `POST` | `/api/cards/<int:pk>/topup/` | JWT (`IsAuthenticated`) | Karta balansini to‘ldirish |

Karta qo‘shish (`POST /api/card/ListAPIView`):

```json
{
  "card_number": "1234567812345678",
  "balans": "100.00"
}
```

- `card_number` aniq 16 ta raqam va takrorlanmas bo‘lishi kerak. Javobda `XXXX XXXX XXXX 5678` ko‘rinishida niqoblanib qaytadi.
- Top-up so‘rov tanasi: `{"amount": "25.00"}` (`min_value=0.01`).

---

### 4. Admin / Boshqaruv marshrutlari (`IsRestaurantOwner` — `is_staff=True`)

Ushbu endpointlar `IsRestaurantOwner` ruxsatini (`request.user.is_staff`) talab qiladi:

| Metod | Yo‘l | View | Izoh |
|---|---|---|---|
| `POST` | `/api/admin/category/create/` | `Admin_Category_CREATE_APIView` | Kategoriya yaratish |
| `GET` | `/api/admin/category/list/` | `Admin_Category_LIST_APIView` | Kategoriyalar ro‘yxati |
| `PUT`, `PATCH` | `/api/admin/category/update/` | `Admin_Category_UPDATE_APIView` | Kategoriyani yangilash |
| `DELETE` | `/api/admin/category/delete/` | `Admin_Category_DELETE_APIView` | Kategoriyani o‘chirish |
| `POST` | `/api/admin/dish/create/` | `Admin_Dish_CREATE_APIView` | Taom yaratish |
| `GET` | `/api/admin/dish/list/` | `Admin_Dish_LIST_APIView` | Taomlar ro‘yxati |
| `PUT`, `PATCH` | `/api/admin/dish/update/` | `Admin_Dish_UPDATE_APIView` | Taomni yangilash |
| `DELETE` | `/api/admin/dish/delete/` | `Admin_Dish_DELETE_APIView` | Taomni o‘chirish |
| `PUT`, `PATCH` | `/api/admin/order/update/` | `Admin_Order_UPDATE_APIView` | Buyurtmani yangilash |
| `DELETE` | `/api/admin/order/delete/` | `Admin_Order_DELETE_APIView` | Buyurtmani o‘chirish |
| `GET` | `/api/admin/Order/<int:id>/status` | `Admin_Order_LIST_APIView` | Buyurtmalar ro‘yxati (`ListAPIView`) |
| `POST` | `/api/order/CraeteAPIView,` | `Order_CraeteAPIView` | Eski admin buyurtma yaratish marshruti |
| `DELETE` | `/api/order/DeleteAPIView` | `Order_DeleteAPIView` | Eski admin buyurtma o‘chirish marshruti |
| `DELETE` | `/api/card/DeleteAPIView` | `Card_DeleteAPIView` | Eski admin karta o‘chirish marshruti |
| `DELETE` | `/api/category/DeleteAPIView` | `Category_DeleteAPIView` | Eski admin kategoriya o‘chirish marshruti |

---

## Ma’lumotlar modellari (`mysite/models.py`)

- **`Category`**: `type_name` (`CharField(100)`).
- **`Dish`**: `name` (`CharField(100)`), `description` (`TextField`), `img` (`ImageField`, `upload_to="products/"`, ixtiyoriy), `category` (`ForeignKey -> Category`), `price` (`IntegerField`), `is_available` (`BooleanField`, default `True`).
- **`Order`**: `user` (`ForeignKey -> User`), `status` (`new`, `preparing`, `ready`, `arriving`, `canceled`), `is_paid` (`BooleanField`), `total_price` (`IntegerField`), `time` (`DateTimeField`, `auto_now_add=True`).
- **`Order_Item`**: `order` (`ForeignKey -> Order`), `dish` (`ForeignKey -> Dish`), `price` (`IntegerField`), `quantity` (`PositiveIntegerField`).
- **`Card`**: `user` (`ForeignKey -> User`), `sixteen_room_number` (`CharField(16)`, `unique=True`), `balans` (`DecimalField(12, 2)`, default `0`).

---

## Tekshiruvda aniqlangan muammolar va eslatmalar

Docs (`/docs/`, `/schema/`) va kod (`mysite/views.py`, `mysite/urls.py`, `mysite/serializer.py`, `src/settings.py`) solishtirilganda quyidagi muhim xatoliklar aniqlandi:

1. **Jonli Railway serveri 502 qaytarmoqda:** `https://django-project-api-production.up.railway.app/` va `/docs/` manzillari `502 Bad Gateway` (`Application failed to respond`) bermoqda. Shuningdek, loyihada `Procfile` / `railway.json` fayllari ko‘rinmaydi, `src/settings.py` oxirida esa ortiqcha `urlpatterns = []` qismi va `settings` qayta importi mavjud.
2. **URL va View parametr nomlari mos emas (`TypeError` xavfi):**
   - `/api/orders/<int:pk>/cancel/` marshruti `pk` yuboradi, lekin `Order_CancelAPIView.post(self, request, id)` `id` kutadi.
   - `/api/cards/<int:pk>/topup/` marshruti `pk` yuboradi, lekin `Card_TopupAPIView.post(self, request, id)` `id` kutadi.
3. **Admin `update` va `delete` URL'larida `<int:pk>` yo‘q:**
   - `/api/admin/category/update/`, `/api/admin/category/delete/`, `/api/admin/dish/update/`, `/api/admin/dish/delete/`, `/api/admin/order/update/`, `/api/admin/order/delete/`, `/api/order/DeleteAPIView`, `/api/card/DeleteAPIView`, `/api/category/DeleteAPIView` marshrutlarida obyekt IDsi (`<int:pk>/`) ko‘rsatilmagan, shu sababli DRF `UpdateAPIView`/`DestroyAPIView` lookup bajara olmaydi.
4. **Admin view'larda `queryset` noto‘g‘ri berilgan:**
   - `Admin_*` view'larda `queryset = Category`, `queryset = Dish`, `queryset = Order` (ya'ni `.objects.all()` o‘rniga model klassining o‘zi) yozilgan.
   - `Card_DeleteAPIView` va `Category_DeleteAPIView` da `queryset = Order.objects.all()` qolib ketgan.
5. **Swagger (`@extend_schema`) mos kelmasliklari:**
   - `Order_PayAPIView` va `Order_CancelAPIView` da `request=Order_Serializer` ko‘rsatilgani uchun Swagger UI bo‘sh POST o‘rniga `Order_` JSON tanasini talab qiladi.
   - `Card_TopupAPIView` javob sxemasi `Card_Topup_Serializer` qilib belgilangan, lekin kod `Card_Serializer` qaytaradi.
   - `Register_APIView` Swagger'da `jwtAuth` xavfsizlik variantini ham chiqaradi, amalda esa `AllowAny`.
6. **Boshqa kod tafsilotlari:**
   - `mysite/serializer.py` da `Register_Serializer` ikki marta e'lon qilingan (84- va 166-qatorlarda; ikkinchisi ustun keladi va birinchisidagi `validate_email` tekshiruvi ishlamay qoladi).
   - `mysite/urls.py` da `/api/order/CraeteAPIView,` marshrutida imlo xatosi va oxirida vergul bor.
   - `Order_ListAPIView` da `get_queryset` metodi ikki marta yozilgan.

---

## Lokal ishga tushirish va testlar

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py runserver
```

Testlarni ishga tushirish:

```powershell
.\.venv\Scripts\python.exe manage.py test
```
