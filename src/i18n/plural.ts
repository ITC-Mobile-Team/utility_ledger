// Українські форми множини: [1 адреса, 2 адреси, 5 адрес]
export const pluralUk = (
  count: number,
  forms: readonly [string, string, string],
) => {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return forms[0];
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return forms[1];
  }
  return forms[2];
};

// Англійські форми множини: [1 address, 2 addresses]
export const pluralEn = (count: number, forms: readonly [string, string]) =>
  count === 1 ? forms[0] : forms[1];
