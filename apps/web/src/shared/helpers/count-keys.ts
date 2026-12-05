type Params<T extends Record<string, any>> = {
  notIn: (keyof T)[];
};

export const countObjectKeys = <T extends Record<string, any>>(
  params: T,
  options: Partial<Params<T>> = {},
) => {
  const { notIn } = options;

  const keys = Object.keys(params);

  if (notIn) {
    const filteredKeys = keys.filter((key) => !notIn.includes(key));
    return filteredKeys.length;
  }

  return keys.length;
};
