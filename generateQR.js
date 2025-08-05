const QRCode = require('qrcode');

// Define the data you want to encode
const data = 'https://next.drogapharmacy.com/api/customer/register';

// Generate a QR code and output it as a PNG image
QRCode.toFile('qrcode.png', data, function (err) {
  if (err) throw err;
  console.log('QR code saved as qrcode.png');
});

// Alternatively, you can generate a QR code as a data URL (base64 image)
QRCode.toDataURL(data, function (err, url) {
  if (err) throw err;
  console.log(url);  // Prints the QR code as a base64 encoded string
});

const generateQR = async (req, res) => {
  try {
    const { data } = req.body;
    QRCode.toFile('qrcode.png', data, function (err) {
      if (err) throw err;
      console.log('QR code saved as qrcode.png');
      res.status(200).send('QR code saved as qrcode.png');
    });
  }
  catch (error) {
    res.status(500).send(error.message);
  }
};

module.exports = generateQR;
