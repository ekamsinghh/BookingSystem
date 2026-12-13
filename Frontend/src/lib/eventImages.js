
const categoryImages = {
  Music: "photo-1501386761578-eac5c94b800a",
  Technology: "photo-1516321318423-f06f85e504b3",
  Comedy: "photo-1585699324551-f6c309eedeca",
  Sports: "photo-1461896836934-ffe607ba8211",
  Art: "photo-1531058020387-3be344556be6",
  Business: "photo-1556761175-b413da4baf72",
  default: "photo-1492684223066-81342ee5ff30",
};

export function getEventImage(category) {
  const imageId = categoryImages[category] || categoryImages.default;

  return `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=1200&q=90`;
}