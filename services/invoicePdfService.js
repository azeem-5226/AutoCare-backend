const { PDFDocument, rgb } = require('pdf-lib');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

const invoicePdfService = {
  generateAndUploadPDF: async (invoice, user) => {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    
    // Draw some text (Basic Invoice template)
    page.drawText(`Invoice: ${invoice.invoiceNumber}`, { x: 50, y: 800, size: 20 });
    page.drawText(`Customer: ${user.name}`, { x: 50, y: 770, size: 12 });
    page.drawText(`Total Amount: INR ${invoice.totalAmount}`, { x: 50, y: 740, size: 14 });
    
    let yPos = 700;
    invoice.lineItems.forEach(item => {
      page.drawText(`${item.description} - Qty: ${item.qty} - Unit Price: ${item.unitPrice} - Total: ${item.total}`, { x: 50, y: yPos, size: 10 });
      yPos -= 20;
    });
    
    const pdfBytes = await pdfDoc.save();
    
    return new Promise((resolve, reject) => {
      let cld_upload_stream = cloudinary.uploader.upload_stream(
        {
          folder: 'autocare/invoices',
          resource_type: 'raw',
          format: 'pdf'
        },
        function(error, result) {
          if (error) reject(error);
          else resolve(result.secure_url);
        }
      );
      streamifier.createReadStream(pdfBytes).pipe(cld_upload_stream);
    });
  }
};

module.exports = invoicePdfService;
