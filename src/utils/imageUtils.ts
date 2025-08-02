export const convertGoogleDriveUrl = (url: string): string => {
  if (!url) return '';
  
  // Check if it's a Google Drive URL
  const driveMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
  if (driveMatch) {
    const fileId = driveMatch[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
  
  // Return original URL if it's not a Google Drive link
  return url;
};

export const isValidImageUrl = (url: string): boolean => {
  if (!url) return false;
  
  // Check for common image extensions or Google Drive URLs
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i;
  const isGoogleDrive = url.includes('drive.google.com');
  const isDirectUrl = imageExtensions.test(url);
  
  return isGoogleDrive || isDirectUrl;
};

export const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
  const img = event.currentTarget;
  const originalSrc = img.src;
  
  // If it's already a converted Google Drive URL and failed, hide the image
  if (originalSrc.includes('drive.google.com/uc')) {
    img.style.display = 'none';
    return;
  }
  
  // Try converting Google Drive URL if it failed
  const convertedUrl = convertGoogleDriveUrl(originalSrc);
  if (convertedUrl !== originalSrc) {
    img.src = convertedUrl;
  } else {
    img.style.display = 'none';
  }
};