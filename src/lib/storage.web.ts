// Browsers have localStorage built in. It is missing only while the web version
// renders on the server, where nobody is logged in.
export const authStorage = typeof localStorage === 'undefined' ? undefined : localStorage;
