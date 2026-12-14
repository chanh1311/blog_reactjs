# Giải thích về CSV Exporter trong React Admin

## Exporter mặc định của React Admin

Nếu bạn **KHÔNG** tạo hàm custom exporter, React Admin sẽ sử dụng **exporter mặc định** được tích hợp sẵn trong package `react-admin`.

### Exporter mặc định được lấy từ đâu?

React Admin export một hàm `csvExporter` mặc định từ package chính. Bạn có thể import và sử dụng nó như sau:

```javascript
import { csvExporter } from 'react-admin';

export const PostList = (props) => (
    <List {...props} exporter={csvExporter}>
        {/* ... */}
    </List>
);
```

Hoặc nếu bạn **KHÔNG** chỉ định prop `exporter` trong `<List>`, React Admin sẽ tự động sử dụng exporter mặc định này.

### Cách hoạt động của exporter mặc định:

1. **Gọi dataProvider**: Exporter mặc định gọi `dataProvider.getList()` với:
   - Các filter hiện tại
   - Các sort hiện tại
   - **KHÔNG có pagination** (để lấy tất cả records)

2. **Chuyển đổi sang CSV**: Tất cả các fields trong records được chuyển đổi thành CSV format

3. **Download file**: File CSV được download về máy

### Vấn đề với exporter mặc định:

❌ **Không có UTF-8 BOM**: Exporter mặc định không thêm UTF-8 BOM vào đầu file CSV, dẫn đến:
- Excel không nhận diện đúng encoding
- Tiếng Việt bị lỗi font (ví dụ: "Công thức" → "CÃ´ng thá")

### Giải pháp: Custom Exporter

Chúng ta đã tạo custom exporter (`src/helpers/csvExporter.js`) để:
- ✅ Thêm UTF-8 BOM (`\uFEFF`) vào đầu file
- ✅ Xử lý nested objects (category.name, user.firstName, etc.)
- ✅ Xử lý arrays và boolean values
- ✅ Escape các ký tự đặc biệt trong CSV

### So sánh:

| Tính năng | Exporter mặc định | Custom Exporter |
|-----------|-------------------|-----------------|
| UTF-8 BOM | ❌ Không có | ✅ Có |
| Tiếng Việt | ❌ Lỗi font | ✅ Hiển thị đúng |
| Nested objects | ⚠️ Hạn chế | ✅ Xử lý tốt |
| Boolean | ⚠️ true/false | ✅ Có/Không |

### Cách sử dụng:

**Option 1: Sử dụng exporter mặc định (không khuyến nghị cho tiếng Việt)**
```javascript
import { csvExporter } from 'react-admin';

export const PostList = (props) => (
    <List {...props} exporter={csvExporter}>
        {/* ... */}
    </List>
);
```

**Option 2: Không chỉ định exporter (sẽ dùng mặc định)**
```javascript
export const PostList = (props) => (
    <List {...props}>
        {/* ... */}
    </List>
);
```

**Option 3: Sử dụng custom exporter (khuyến nghị)**
```javascript
import csvExporter from '../helpers/csvExporter';

export const PostList = (props) => (
    <List {...props} exporter={csvExporter}>
        {/* ... */}
    </List>
);
```

## Kết luận

- React Admin có exporter mặc định được export từ package `react-admin`
- Exporter mặc định **không hỗ trợ UTF-8 BOM**, dẫn đến lỗi font tiếng Việt
- Custom exporter của chúng ta đã sửa vấn đề này bằng cách thêm UTF-8 BOM

