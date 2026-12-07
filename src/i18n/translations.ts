import type { Language } from '../types';

export interface TranslationDictionary {
  appName: string;
  appSubtitle: string;
  languageLabel: string;
  themeLabel: string;
  themeSystem: string;
  themeLight: string;
  themeDark: string;
  dropzoneTitle: string;
  dropzoneSubtitle: string;
  dropzoneFormats: string;
  browseFiles: string;
  pasteShortcutHint: string;
  extractionModeLabel: string;
  modeAuto: string;
  modeAutoDesc: string;
  modeExif: string;
  modeExifDesc: string;
  modeOcr: string;
  modeOcrDesc: string;
  queueTitle: string;
  clearAll: string;
  removeImage: string;
  statusPending: string;
  statusScanningExif: string;
  statusScanningOcr: string;
  statusFound: string;
  statusNotFound: string;
  statusError: string;
  sourceExif: string;
  sourceOcr: string;
  sourceManual: string;
  scanWithOcr: string;
  rescanImage: string;
  coordinatesTitle: string;
  decimalDegrees: string;
  dmsLabel: string;
  latitude: string;
  longitude: string;
  copy: string;
  copied: string;
  editManually: string;
  manualInputPlaceholder: string;
  applyCoordinates: string;
  cancel: string;
  invalidCoordinateError: string;
  openInGoogleEarth: string;
  openInGoogleEarth3D: string;
  copyGoogleEarthLink: string;
  googleEarthHint: string;
  noCoordinatesTitle: string;
  noCoordinatesDesc: string;
  tryOcrHint: string;
  manualEntryBtn: string;
  candidatesTitle: string;
  exifMetadataTitle: string;
  ocrRawTextTitle: string;
  cameraLabel: string;
  capturedAtLabel: string;
  altitudeLabel: string;
  directionLabel: string;
  dimensionsLabel: string;
  fileSizeLabel: string;
  mapTitle: string;
  mapSatellite: string;
  mapStreet: string;
  mapRecenter: string;
  mapDragHint: string;
  mapEmptyTitle: string;
  mapEmptyDesc: string;
  formatDd: string;
  formatDms: string;
  formatDdm: string;
  formatUtm: string;
  footerPrivacyNote: string;
  noExifMetadata: string;
  noOcrText: string;
}

export const translations: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'Coordinate Image Finder',
    appSubtitle: 'Extract GPS or watermarked coordinates and inspect them in Google Earth',
    languageLabel: 'Language',
    themeLabel: 'Theme',
    themeSystem: 'System',
    themeLight: 'Light',
    themeDark: 'Dark',
    dropzoneTitle: 'Drop images here to find coordinates',
    dropzoneSubtitle: 'Supports GPS EXIF metadata and on-image watermark OCR',
    dropzoneFormats: 'JPG, PNG, WEBP, HEIC/TIFF screenshots',
    browseFiles: 'Choose Images',
    pasteShortcutHint: 'Tip: You can also paste a screenshot directly with Ctrl+V / Cmd+V',
    extractionModeLabel: 'Scan Mode',
    modeAuto: 'Auto (EXIF → OCR)',
    modeAutoDesc: 'Checks EXIF GPS first, then runs OCR if none found',
    modeExif: 'EXIF Only',
    modeExifDesc: 'Reads embedded camera/phone GPS metadata',
    modeOcr: 'OCR Only',
    modeOcrDesc: 'Scans text & watermarks printed on the image',
    queueTitle: 'Images',
    clearAll: 'Clear All',
    removeImage: 'Remove image',
    statusPending: 'Queued',
    statusScanningExif: 'Reading EXIF GPS...',
    statusScanningOcr: 'Scanning text (OCR)...',
    statusFound: 'Coordinates Found',
    statusNotFound: 'No Coordinates Found',
    statusError: 'Scan Error',
    sourceExif: 'EXIF GPS',
    sourceOcr: 'OCR Text',
    sourceManual: 'Manual / Pin',
    scanWithOcr: 'Scan with OCR',
    rescanImage: 'Re-scan',
    coordinatesTitle: 'Extracted Coordinates',
    decimalDegrees: 'Decimal Degrees (DD)',
    dmsLabel: 'Degrees Minutes Seconds (DMS)',
    latitude: 'Latitude',
    longitude: 'Longitude',
    copy: 'Copy',
    copied: 'Copied',
    editManually: 'Edit / Enter Manually',
    manualInputPlaceholder: 'e.g. 11.5564, 104.9282 or 11°33\'23"N 104°55\'41"E or 48P 492170 1277564',
    applyCoordinates: 'Apply',
    cancel: 'Cancel',
    invalidCoordinateError:
      'Could not parse valid coordinates. Try DD, DMS, DDM, or UTM format.',
    openInGoogleEarth: 'Open in Google Earth',
    openInGoogleEarth3D: '3D View in Earth',
    copyGoogleEarthLink: 'Copy Earth Link',
    googleEarthHint: 'Opens the exact pinned location in Google Earth Web in a new tab.',
    noCoordinatesTitle: 'No coordinates detected yet',
    noCoordinatesDesc:
      'This image has no GPS metadata or readable coordinate text. You can retry with OCR or enter coordinates manually.',
    tryOcrHint: 'Try OCR Scan',
    manualEntryBtn: 'Enter Coordinates Manually',
    candidatesTitle: 'Detected Candidates',
    exifMetadataTitle: 'EXIF & Camera Details',
    ocrRawTextTitle: 'Raw OCR Text',
    cameraLabel: 'Camera',
    capturedAtLabel: 'Captured',
    altitudeLabel: 'Altitude',
    directionLabel: 'Heading',
    dimensionsLabel: 'Dimensions',
    fileSizeLabel: 'File Size',
    mapTitle: 'Interactive Map Preview',
    mapSatellite: 'Satellite',
    mapStreet: 'Street',
    mapRecenter: 'Recenter',
    mapDragHint: 'Drag the pin to fine-tune the position before opening Google Earth.',
    mapEmptyTitle: 'Ready to Locate',
    mapEmptyDesc:
      'Upload or paste an image on the left, or enter coordinates manually to preview here.',
    formatDd: 'DD',
    formatDms: 'DMS',
    formatDdm: 'DDM',
    formatUtm: 'UTM',
    footerPrivacyNote:
      '100% local processing — your images never leave your browser.',
    noExifMetadata: 'No EXIF GPS/camera tags found in this file.',
    noOcrText: 'No text detected in this image.',
  },
  km: {
    appName: 'កម្មវិធីស្វែងរកកូអរដោនេពីរូបភាព',
    appSubtitle: 'ទាញយកកូអរដោនេ GPS ឬអក្សរលើរូបភាព រួចពិនិត្យក្នុង Google Earth',
    languageLabel: 'ភាសា',
    themeLabel: 'ផ្ទៃបង្ហាញ',
    themeSystem: 'តាមប្រព័ន្ធ',
    themeLight: 'ភ្លឺ',
    themeDark: 'ងងឹត',
    dropzoneTitle: 'ទម្លាក់រូបភាពទីនេះ ដើម្បីស្វែងរកកូអរដោនេ',
    dropzoneSubtitle: 'គាំទ្រទិន្នន័យ EXIF GPS និងការស្កេនអក្សរ OCR លើរូបភាព',
    dropzoneFormats: 'រូបភាព JPG, PNG, WEBP, HEIC/TIFF ឬរូបថតអេក្រង់',
    browseFiles: 'ជ្រើសរើសរូបភាព',
    pasteShortcutHint: 'គន្លឹះ៖ អ្នកក៏អាចបិទភ្ជាប់រូបភាពផ្ទាល់ដោយប្រើ Ctrl+V / Cmd+V',
    extractionModeLabel: 'របៀបស្កេន',
    modeAuto: 'ស្វ័យប្រវត្តិ (EXIF → OCR)',
    modeAutoDesc: 'ពិនិត្យ EXIF GPS មុន រួចស្កេន OCR បើរកមិនឃើញ',
    modeExif: 'តែ EXIF ប៉ុណ្ណោះ',
    modeExifDesc: 'អានទិន្នន័យទីតាំង GPS ដែលភ្ជាប់មកជាមួយរូបភាព',
    modeOcr: 'តែ OCR ប៉ុណ្ណោះ',
    modeOcrDesc: 'ស្កេនអក្សរកូអរដោនេដែលបង្ហាញនៅលើរូបភាព',
    queueTitle: 'រូបភាព',
    clearAll: 'សម្អាតទាំងអស់',
    removeImage: 'លុបរូបភាព',
    statusPending: 'កំពុងរង់ចាំ',
    statusScanningExif: 'កំពុងអាន EXIF GPS...',
    statusScanningOcr: 'កំពុងស្កេនអក្សរ (OCR)...',
    statusFound: 'រកឃើញកូអរដោនេ',
    statusNotFound: 'រកមិនឃើញកូអរដោនេ',
    statusError: 'មានបញ្ហាក្នុងការស្កេន',
    sourceExif: 'EXIF GPS',
    sourceOcr: 'អក្សរ OCR',
    sourceManual: 'បញ្ចូលដោយដៃ / ម្ជុល',
    scanWithOcr: 'ស្កេនដោយ OCR',
    rescanImage: 'ស្កេនម្ដងទៀត',
    coordinatesTitle: 'កូអរដោនេដែលរកឃើញ',
    decimalDegrees: 'ដឺក្រេទសភាគ (DD)',
    dmsLabel: 'ដឺក្រេ នាទី វិនាទី (DMS)',
    latitude: 'រយៈទទឹង (Lat)',
    longitude: 'រយៈបណ្ដោយ (Lng)',
    copy: 'ចម្លង',
    copied: 'បានចម្លង',
    editManually: 'កែប្រែ / បញ្ចូលដោយដៃ',
    manualInputPlaceholder: 'ឧ. 11.5564, 104.9282 ឬ 11°33\'23"N 104°55\'41"E ឬ 48P 492170 1277564',
    applyCoordinates: 'អនុវត្ត',
    cancel: 'បោះបង់',
    invalidCoordinateError:
      'មិនអាចបម្លែងកូអរដោនេបានទេ។ សូមសាកល្បងទម្រង់ DD, DMS, DDM ឬ UTM។',
    openInGoogleEarth: 'បើកក្នុង Google Earth',
    openInGoogleEarth3D: 'មើលជា 3D ក្នុង Earth',
    copyGoogleEarthLink: 'ចម្លងតំណ Earth',
    googleEarthHint: 'បើកទីតាំងជាក់លាក់នេះក្នុង Google Earth Web នៅផ្ទាំងថ្មី។',
    noCoordinatesTitle: 'មិនទាន់រកឃើញកូអរដោនេនៅឡើយទេ',
    noCoordinatesDesc:
      'រូបភាពនេះគ្មានទិន្នន័យ GPS ឬអក្សរកូអរដោនេដែលអាចអានបានទេ។ អ្នកអាចស្កេនដោយ OCR ឬបញ្ចូលដោយដៃ។',
    tryOcrHint: 'សាកល្បងស្កេន OCR',
    manualEntryBtn: 'បញ្ចូលកូអរដោនេដោយដៃ',
    candidatesTitle: 'ជម្រើសកូអរដោនេដែលរកឃើញ',
    exifMetadataTitle: 'ព័ត៌មាន EXIF និងកាមេរ៉ា',
    ocrRawTextTitle: 'អក្សរ OCR ដែលអានបាន',
    cameraLabel: 'កាមេរ៉ា',
    capturedAtLabel: 'កាលបរិច្ឆេទថត',
    altitudeLabel: 'កម្ពស់',
    directionLabel: 'ទិសដៅ',
    dimensionsLabel: 'ទំហំរូបភាព',
    fileSizeLabel: 'ទំហំឯកសារ',
    mapTitle: 'ផែនទីពិនិត្យមើលជាមុន',
    mapSatellite: 'ផ្កាយរណប',
    mapStreet: 'ផ្លូវថ្នល់',
    mapRecenter: 'តម្រឹមកណ្ដាល',
    mapDragHint: 'អូសម្ជុលលើផែនទី ដើម្បីកែសម្រួលទីតាំងមុនពេលបើក Google Earth។',
    mapEmptyTitle: 'រួចរាល់សម្រាប់ស្វែងរកទីតាំង',
    mapEmptyDesc:
      'ផ្ទុកឡើង ឬបិទភ្ជាប់រូបភាពនៅខាងឆ្វេង ឬបញ្ចូលកូអរដោនេដោយដៃដើម្បីមើលទីតាំង។',
    formatDd: 'DD',
    formatDms: 'DMS',
    formatDdm: 'DDM',
    formatUtm: 'UTM',
    footerPrivacyNote:
      'ដំណើរការក្នុងម៉ាស៊ីន 100% — រូបភាពរបស់អ្នកមិនត្រូវបានផ្ញើចេញពីកម្មវិធីរុករកទេ។',
    noExifMetadata: 'គ្មានទិន្នន័យ EXIF GPS ឬកាមេរ៉ានៅក្នុងឯកសារនេះទេ។',
    noOcrText: 'រកមិនឃើញអក្សរនៅក្នុងរូបភាពនេះទេ។',
  },
};
