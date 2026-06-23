const {
    Document
} = require('./src/models');

async function fixData() {
    try {
        const documents = await Document.findAll();

        console.log(`Tìm thấy ${documents.length} tài liệu`);

        let fixed = 0;

        for (const doc of documents) {
            const title = doc.title || '';
            const fileName = doc.file_name || '';

            // title chứa ký tự lỗi nhưng file_name bình thường
            if (
                title.includes('�') &&
                fileName &&
                !fileName.includes('�')
            ) {
                await doc.update({
                    title: fileName
                });

                fixed++;

                console.log(
                    `✅ Fixed ID ${doc.id}: "${title}" -> "${fileName}"`
                );
            }
        }

        console.log(`\n✅ Đã sửa ${fixed} tài liệu`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Lỗi:', error);
        process.exit(1);
    }
}

fixData();