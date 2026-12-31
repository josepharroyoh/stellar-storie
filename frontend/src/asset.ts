// Ruta de un archivo de public/, válida también si la página no vive en la raíz del dominio
export const asset = (p: string) => import.meta.env.BASE_URL + p.replace(/^\/|^public\//, "");
