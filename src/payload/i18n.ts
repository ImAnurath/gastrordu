/**
 * Turkish overrides for Payload admin strings that @payloadcms/translations still ships in
 * English (or with a typo) for `tr`. Merged over the stock `tr` pack by Payload.
 * Found by an audit of every admin view; see the key list in __tests__/i18n.test.ts.
 */
export const trOverrides = {
  general: {
    or: 'veya',
    // Pagination reads "1-10 / 24".
    of: '/',
  },
  fields: {
    chooseBetweenCustomTextOrDocument: 'Kendi adresinizi yazın ya da başka bir belgeye bağlantı verin.',
    itemsAndMore: '{{items}} ve {{count}} tane daha',
    relationTo: 'İlişki türü',
  },
  version: {
    confirmRevertToSaved: 'Kaydedilmiş sürüme dönmeyi onaylayın',
  },
  validation: {
    invalidBlock: '"{{block}}" bölümüne burada izin verilmiyor.',
    invalidBlocks: 'Bu alan artık izin verilmeyen bölümler içeriyor: {{blocks}}.',
  },
}
