/** Chapter numbers as printed on the record. Bulgarian sides are А and Б. */
export const chapterNo = (id, locale) => (locale === 'bg' ? id.replace('A', 'А').replace('B', 'Б') : id)
export const clock = (secs) => `${Math.floor(secs / 60)}:${String(Math.round(secs % 60)).padStart(2, '0')}`
