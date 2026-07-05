const Invoice = require('../models/Invoice');

const generateInvoiceNumber = async () => {
  const today = new Date();
  const dateStr = today.getFullYear().toString() + 
                 (today.getMonth() + 1).toString().padStart(2, '0') + 
                 today.getDate().toString().padStart(2, '0');
  
  // Find the last invoice for today
  const lastInvoice = await Invoice.findOne({ invoiceNumber: new RegExp(`^INV-${dateStr}-`) })
                                   .sort({ invoiceNumber: -1 });
  
  let seq = 1;
  if (lastInvoice && lastInvoice.invoiceNumber) {
    const lastSeq = parseInt(lastInvoice.invoiceNumber.split('-')[2]);
    seq = lastSeq + 1;
  }
  
  return `INV-${dateStr}-${seq.toString().padStart(4, '0')}`;
};

module.exports = generateInvoiceNumber;
