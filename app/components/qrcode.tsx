import React from 'react';

interface QRCodeProps {
  url: string;
  size?: number; // Optional size prop for customizing QR code size
}

const QRCode: React.FC<QRCodeProps> = ({ url, size = 200 }) => {
  // Generate QR code URL using the GoQR API
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?data=${encodeURIComponent(url)}&size=${size}x${size}`;

  return (
    <div className='qr blurred-background rounded'>
      <div className="flex justify-center items-center qr">
        <img src={qrCodeUrl} alt="QR Code" className="border rounded-md" />
      </div>
    </div>
  );
};

export default QRCode;
