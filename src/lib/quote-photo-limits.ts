export const maxPhotoCount = 4
export const maxOriginalPhotoBytes = 5 * 1024 * 1024
// Leave room for multipart fields and headers below the 4 MiB action limit.
export const maxTotalPhotoBytes = 3_750_000
export const allowedPhotoTypes = ['image/jpeg', 'image/png', 'image/webp']
