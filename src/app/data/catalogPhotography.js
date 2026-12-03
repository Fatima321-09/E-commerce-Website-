// These published images returned HTTP 200 with an image content type.
export const catalogPhotography = {
  "hero": "https://images.unsplash.com/photo-1664095885291-80e42e5692ae?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=60&w=3000",
  "campaign": "https://images.pexels.com/photos/6764122/pexels-photo-6764122.jpeg?auto=compress&dpr=1&h=750&w=1260",
  "brandStory": "https://cdn.shopify.com/s/files/1/0123/5065/2473/files/Denim_SEO_1_DK_1.jpg?format=webp&height=1800&v=1711394956&width=1800"
};

// The landing page uses jeans photos that show the garment without a face.
const landingJeansPhotos = new Set([
  "https://lscoglobal.scene7.com/is/image/lscoglobal/WB_19887-0379_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400",
  "https://lscoglobal.scene7.com/is/image/lscoglobal/MB_04511-5834_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400",
  "https://lscoglobal.scene7.com/is/image/lscoglobal/MB_00501-0000_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400",
  "https://lscoglobal.scene7.com/is/image/lscoglobal/MB_00550-4891_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400",
  "https://lscoglobal.scene7.com/is/image/lscoglobal/MB_28833-1195_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400",
  "https://lscoglobal.scene7.com/is/image/lscoglobal/MB_05510-0862_GLO_CL_FV?fit=crop%2C1&fmt=jpeg&hei=400&op_usm=0.6%2C0.6%2C8&qlt=70&resMode=sharp2&wid=400"
]);

export const landingDenim = (products) => products.filter(({ image }) => landingJeansPhotos.has(image));
