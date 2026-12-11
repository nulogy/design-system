// Return types are intentionally loose: callers spread the results into components with differing prop types.
type Subset = Record<string, any>;

export const pick = (o: object, ...fields: string[]): any => {
  const objectProps = Object.keys(o);
  return fields.reduce<Subset>((a, x) => {
    if (objectProps.includes(x)) a[x] = o[x];
    return a;
  }, {});
};

export const getSubset = (o: object, propObj: object): any => pick(o, ...Object.keys(propObj));

export const omitSubset = (o: object, propObj: object): any => {
  const fields = Object.keys(propObj);
  return Object.keys(o).reduce<Subset>((a, x) => {
    if (!fields.includes(x)) a[x] = o[x];
    return a;
  }, {});
};
