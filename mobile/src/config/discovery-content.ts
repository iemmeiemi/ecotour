// Supplemental content and explicitly separate sample booking routes share this development switch.
// Real catalog/booking routes never fall back to these previews after an API error.
// Set to "none" to exercise missing-content states; never enable sample content in release builds.
export const discoveryContentMode: 'mock' | 'none' = __DEV__ && process.env.EXPO_PUBLIC_DISCOVERY_CONTENT_MODE !== 'none' ? 'mock' : 'none';
