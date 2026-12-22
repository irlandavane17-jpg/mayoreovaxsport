const seedProducts = [
  { id: "helmet-red", name: "Casco de taekwondo rojo", category: "Taekwondo", description: "", price: 70, photos: ["foto1cascorojo.jpg", "foto1.1cascorojo.jpg", "foto1.2cascorojo.jpg"], colors: ["Rojo"] },
  { id: "helmet-blue", name: "Casco de taekwondo azul", category: "Taekwondo", description: "", price: 70, photos: ["foto2cascoazul.jpg", "foto2.1cascoazul.jpg", "foto2.2cascoazul.jpg"], colors: ["Azul"] },
  { id: "dobok-red", name: "Dobok rojo", category: "Doboks y uniformes", description: "", price: 80, photos: ["foto3dobokrojo.jpg", "foto3.1dobokrojo.jpg"], colors: ["Rojo"] },
  { id: "dobok-blue", name: "Dobok azul", category: "Doboks y uniformes", description: "", price: 80, photos: ["foto4dobokazul.jpg", "foto4.1dobokazul.jpg"], colors: ["Azul"] },
  { id: "taekwondo-figure", name: "El niño de la patada", category: "Accesorios para competidores", description: "", price: 70, photos: ["foto5personatae.jpg"] },
  { id: "paddle", name: "Palchagui", category: "Equipo de entrenamiento", description: "", price: 55, photos: ["foto6palchagui.jpg"] },
  { id: "chest-guard-red", name: "Peto rojo", category: "Taekwondo", description: "", price: 65, photos: ["foto7petorojo.jpg"], colors: ["Rojo"] },
  { id: "chest-guard-blue", name: "Peto azul", category: "Taekwondo", description: "", price: 65, photos: ["foto7.1petoazul.jpg", "foto7petorojo.jpg"], colors: ["Azul"] },
  { id: "boxing-bag", name: "Saco de box", category: "Equipo de entrenamiento", description: "", price: 65, photos: ["foto8sacodebox.jpg"] },
  { id: "black-belt", name: "Cinta negra", category: "Taekwondo", description: "", price: 50, photos: ["foto9cintanegra.jpg", "foto9.1cintanegra.jpg"], colors: ["Negro"] },
  { id: "gold-heart", name: "Collar dorado corazón", category: "Accesorios deportivos", description: "", price: 70, photos: ["foto10collardoradocorazon.jpg"], colors: ["Dorado"] },
  { id: "silver-heart", name: "Collar plateado corazón", category: "Accesorios deportivos", description: "", price: 70, photos: ["foto11collarplateadocorazon.jpg"], colors: ["Plateado"] },
  { id: "gold-kick", name: "Collar dorado patada", category: "Accesorios deportivos", description: "", price: 70, photos: ["foto12collardoradopatada.jpg"], colors: ["Dorado"] },
  { id: "silver-kick", name: "Collar plateado patada", category: "Accesorios deportivos", description: "", price: 70, photos: ["foto13collarplateadopatada.jpg"], colors: ["Plateado"] },
  { id: "taekwondo-slides", name: "Charms para crocs", category: "Accesorios deportivos", description: "", price: 100, photos: ["foto14crocs.jpg", "foto14.1crocschanclas.jpg"] },
  { id: "belt-rack", name: "Porta cintas", category: "Accesorios para competidores", description: "", price: 150, photos: ["foto15portacintas.jpg", "foto15.1portacintas.jpg", "foto15.2portacintas.jpg", "foto15.3portacintas.jpg"] },
  { id: "medal-holder", name: "Portamedallas", category: "Accesorios para competidores", description: "", price: 50, photos: ["foto16portamedallas.jpg"] },
  { id: "pins", name: "Pines", category: "Accesorios deportivos", description: "", price: 10, photos: ["foto17pines.jpg", "foto17.1pines.jpg"] },
  { id: "teddy-bear", name: "Oso de peluche", category: "Accesorios deportivos", description: "", price: 350, photos: ["foto18osodepeluche.jpg"] }
];

const STORAGE = { products: "vaxsport_products_v1", cart: "vaxsport_cart_v1", settings: "vaxsport_settings_v1" };
const DEFAULT_WHATSAPP = "524771246447";
const fallbackDescription = "Consulta detalles y disponibilidad.";
let products = readStored(STORAGE.products, seedProducts);
products = products.map((product) => product.id === "chest-guard" ? {
  ...product,
  id: "chest-guard-red",
  name: "Peto rojo",
  price: 75,
  photos: ["foto7petorojo.jpg"],
  colors: ["Rojo"]
} : product);
const seedPrices = new Map(seedProducts.map((product) => [product.id, product.price]));
const seedNames = new Map(seedProducts.map((product) => [product.id, product.name]));
products = products.map((product) => seedPrices.has(product.id) ? { ...product, name: seedNames.get(product.id), price: seedPrices.get(product.id) } : product);
if (!products.some((product) => product.id === "chest-guard-blue")) {
  const blueGuard = seedProducts.find((product) => product.id === "chest-guard-blue");
  products.splice(products.findIndex((product) => product.id === "chest-guard-red") + 1, 0, blueGuard);
}
if (!products.some((product) => product.id === "teddy-bear")) {
  products.push(seedProducts.find((product) => product.id === "teddy-bear"));
}
let cart = readStored(STORAGE.cart, []).map((item) => {
  if (item.productId !== "chest-guard") return item;
  const productId = item.options?.color === "Azul" ? "chest-guard-blue" : "chest-guard-red";
  return { ...item, productId, key: `${productId}|${item.options?.size || ""}|${item.options?.color || ""}` };
});
let settings = { whatsapp: DEFAULT_WHATSAPP, instagram: "", currency: "MXN", ...readStored(STORAGE.settings, {}) };
if (!settings.whatsapp) settings.whatsapp = DEFAULT_WHATSAPP;
if (!settings.currency) settings.currency = "MXN";
let activeProduct = null;
let activePhotoIndex = 0;
let draftPhotos = [];
let toastTimer;

const byId = (id) => document.getElementById(id);
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const imageSource = (photo) => photo && (photo.data || photo.src) ? (photo.data || photo.src) : photo;
const productPhotos = (product) => (Array.isArray(product.photos) && product.photos.length ? product.photos : []);
const priceText = (price) => {
  if (!Number.isFinite(Number(price)) || price === "" || price === null) return "Consultar precio";
  return new Intl.NumberFormat("es-MX", { style: "currency", currency: settings.currency || "MXN", minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(price));
};
const overlayReturnFocus = {};

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`No se pudo leer ${key} desde el almacenamiento local.`, error);
    window.addEventListener("load", () => showToast("No fue posible leer los datos guardados. Se mostrarán los datos iniciales."));
    return fallback;
  }
}

function saveStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`No se pudieron guardar los datos en ${key}.`, error);
    showToast("No se guardaron los cambios. Revisa el espacio disponible del navegador.");
    return false;
  }
}

function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3400);
}

function imageError(img) {
  img.addEventListener("error", () => {
    img.removeAttribute("src");
    img.alt = "Imagen no disponible";
    img.parentElement?.classList.add("image-unavailable");
  }, { once: true });
}

function renderFilters() {
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  const colors = [...new Set(products.flatMap((product) => product.colors || []))].sort((a, b) => a.localeCompare(b, "es"));
  const sizes = [...new Set(products.flatMap((product) => product.sizes || []))].sort((a, b) => a.localeCompare(b, "es"));
  const fill = (id, values, placeholder) => {
    const select = byId(id);
    const previous = select.value;
    select.innerHTML = `<option value="">${placeholder}</option>${values.map((value) => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join("")}`;
    if (values.includes(previous)) select.value = previous;
  };
  fill("categoryFilter", categories, "Todas las categorías");
  fill("colorFilter", colors, "Todos los colores");
  fill("sizeFilter", sizes, "Todas las medidas");
  byId("categoryOptions").innerHTML = categories.map((category) => `<option value="${escapeHTML(category)}"></option>`).join("");
}

function matchesFilters(product) {
  const query = byId("searchInput").value.trim().toLocaleLowerCase("es");
  const price = product.price === "" || product.price == null ? null : Number(product.price);
  const minimum = byId("minPrice").value === "" ? null : Number(byId("minPrice").value);
  const maximum = byId("maxPrice").value === "" ? null : Number(byId("maxPrice").value);
  const status = byId("availabilityFilter").value;
  if (query && !product.name.toLocaleLowerCase("es").includes(query)) return false;
  if (byId("categoryFilter").value && product.category !== byId("categoryFilter").value) return false;
  if (byId("colorFilter").value && !(product.colors || []).includes(byId("colorFilter").value)) return false;
  if (byId("sizeFilter").value && !(product.sizes || []).includes(byId("sizeFilter").value)) return false;
  if (minimum !== null && (price === null || price < minimum)) return false;
  if (maximum !== null && (price === null || price > maximum)) return false;
  if (status === "unknown" && product.availability) return false;
  if (status === "available" && product.availability !== "available") return false;
  if (status === "unavailable" && product.availability !== "unavailable") return false;
  return true;
}

function renderProducts() {
  const sort = byId("sortFilter").value;
  const filtered = products.map((product, index) => ({ product, index })).filter(({ product }) => matchesFilters(product));
  if (sort === "low") filtered.sort((a, b) => {
    const ap = a.product.price == null || a.product.price === "" ? Infinity : Number(a.product.price);
    const bp = b.product.price == null || b.product.price === "" ? Infinity : Number(b.product.price);
    return ap - bp || a.index - b.index;
  });
  if (sort === "high") filtered.sort((a, b) => {
    const ap = a.product.price == null || a.product.price === "" ? -Infinity : Number(a.product.price);
    const bp = b.product.price == null || b.product.price === "" ? -Infinity : Number(b.product.price);
    return bp - ap || a.index - b.index;
  });
  if (sort === "recent") filtered.sort((a, b) => (Number(b.product.createdAt) || 0) - (Number(a.product.createdAt) || 0) || a.index - b.index);
  byId("productGrid").innerHTML = filtered.map(({ product }, index) => {
    const photo = productPhotos(product)[0];
    return `<article class="product-card product-card-${escapeHTML(product.id)}" style="animation-delay:${Math.min(index * 35, 280)}ms">
      <div class="product-picture" role="button" tabindex="0" data-open-product="${escapeHTML(product.id)}" aria-label="Ver ${escapeHTML(product.name)}">
        ${photo ? `<img src="${escapeHTML(imageSource(photo))}" alt="${escapeHTML(product.name)}" loading="lazy">` : ""}
        <span class="card-view" aria-hidden="true">↗</span>
      </div>
      <div class="product-info">
        <button class="product-name" data-open-product="${escapeHTML(product.id)}">${escapeHTML(product.name)}</button>
        <div class="product-price">${escapeHTML(priceText(product.price))}</div>
        <p class="product-description">${escapeHTML(product.description || fallbackDescription)}</p>
        <button class="product-link" data-open-product="${escapeHTML(product.id)}">Ver producto <span aria-hidden="true">↗</span></button>
      </div>
    </article>`;
  }).join("");
  byId("productGrid").querySelectorAll(".product-picture img").forEach(imageError);
  byId("emptyState").hidden = filtered.length !== 0;
  byId("resultCount").textContent = `${filtered.length} ${filtered.length === 1 ? "producto" : "productos"}`;
}

function openOverlay(id) {
  overlayReturnFocus[id] = document.activeElement;
  byId(id).classList.add("open");
  byId(id).setAttribute("aria-hidden", "false");
  document.body.classList.add("locked");
}

function closeOverlay(id) {
  const overlay = byId(id);
  if (overlay.contains(document.activeElement)) {
    const previous = overlayReturnFocus[id];
    const fallbackId = id === "productOverlay" ? "cartOpen" : id === "zoomOverlay" ? "zoomOpen" : "adminOpen";
    const fallback = byId(fallbackId);
    const previousIsVisible = previous && previous.getClientRects().length && getComputedStyle(previous).visibility !== "hidden";
    const target = previousIsVisible && !overlay.contains(previous) ? previous : fallback?.getClientRects().length && getComputedStyle(fallback).visibility !== "hidden" ? fallback : byId("menuToggle");
    target?.focus();
  }
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".overlay.open") && !byId("cartDrawer").classList.contains("open")) document.body.classList.remove("locked");
}

function openProduct(id) {
  activeProduct = products.find((product) => product.id === id);
  if (!activeProduct) return;
  activePhotoIndex = 0;
  byId("detailName").textContent = activeProduct.name;
  byId("detailCategory").innerHTML = `<span class="eyebrow-line"></span>${escapeHTML(activeProduct.category || "VAXSPORT")}`;
  byId("detailPrice").textContent = priceText(activeProduct.price);
  byId("detailDescription").textContent = activeProduct.description || fallbackDescription;
  const availability = activeProduct.availability === "available" ? "Disponible" : activeProduct.availability === "unavailable" ? "No disponible" : "Consultar disponibilidad";
  const details = [
    ["Medidas", (activeProduct.sizes || []).join(", ") || "Consultar"],
    ["Colores", (activeProduct.colors || []).join(", ") || "Consultar"],
    ["Material", activeProduct.material || "No especificado"],
    ["Disponibilidad", availability]
  ];
  byId("detailSpecs").innerHTML = details.map(([label, value]) => `<div class="spec-row"><span>${label}</span><span>${escapeHTML(value)}</span></div>`).join("");
  const fields = [];
  if ((activeProduct.sizes || []).length) fields.push(makeOptionSelect("Medida", "size", activeProduct.sizes));
  if ((activeProduct.colors || []).length) fields.push(makeOptionSelect("Color", "color", activeProduct.colors));
  byId("optionFields").innerHTML = fields.join("");
  byId("detailQuantity").value = "1";
  renderGallery();
  openOverlay("productOverlay");
}

function makeOptionSelect(label, key, values) {
  return `<label>${label}<select data-option="${key}" aria-label="${label}"><option value="">Selecciona ${label.toLocaleLowerCase("es")}</option>${values.map((value) => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join("")}</select></label>`;
}

function renderGallery() {
  const photos = productPhotos(activeProduct);
  const current = photos[activePhotoIndex];
  const image = byId("detailImage");
  image.src = current ? imageSource(current) : "";
  image.alt = activeProduct?.name || "Fotografía del producto";
  imageError(image);
  byId("thumbnailRow").innerHTML = photos.map((photo, index) => `<button class="thumbnail ${index === activePhotoIndex ? "active" : ""}" data-photo-index="${index}" aria-label="Ver fotografía ${index + 1}"><img src="${escapeHTML(imageSource(photo))}" alt="" loading="lazy"></button>`).join("");
  byId("thumbnailRow").querySelectorAll("img").forEach(imageError);
  const multiple = photos.length > 1;
  byId("galleryPrev").hidden = !multiple;
  byId("galleryNext").hidden = !multiple;
  byId("zoomOpen").hidden = !current;
}

function changePhoto(direction) {
  const photos = productPhotos(activeProduct);
  if (!photos.length) return;
  activePhotoIndex = (activePhotoIndex + direction + photos.length) % photos.length;
  renderGallery();
}

function selectedOptions() {
  const options = {};
  byId("optionFields").querySelectorAll("select").forEach((select) => { options[select.dataset.option] = select.value; });
  return options;
}

function addToCart(product, options, quantity) {
  const key = `${product.id}|${options.size || ""}|${options.color || ""}`;
  const existing = cart.find((item) => item.key === key);
  if (existing) existing.quantity += quantity;
  else cart.push({ key, productId: product.id, quantity, options });
  if (!saveStored(STORAGE.cart, cart)) return;
  renderCart();
  closeOverlay("productOverlay");
  showToast(`${product.name} se agregó al carrito.`);
}

function renderCart() {
  const count = cart.reduce((total, item) => total + Math.max(0, Number(item.quantity) || 0), 0);
  byId("cartCount").textContent = String(count);
  byId("cartTitleCount").textContent = `(${count})`;
  if (!cart.length) {
    byId("cartItems").innerHTML = '<div class="cart-empty">Aún no agregas productos.<br>Explora la colección y encuentra tu próximo equipo.</div>';
  } else {
    byId("cartItems").innerHTML = cart.map((item) => {
      const product = products.find((candidate) => candidate.id === item.productId);
      if (!product) return "";
      const variants = [item.options?.size && `Medida: ${item.options.size}`, item.options?.color && `Color: ${item.options.color}`].filter(Boolean).join(" · ") || "Variantes por confirmar";
      const photo = productPhotos(product)[0];
      return `<article class="cart-item">
        <div class="cart-item-image">${photo ? `<img src="${escapeHTML(imageSource(photo))}" alt="" loading="lazy">` : ""}</div>
        <div><h3 class="cart-item-name">${escapeHTML(product.name)}</h3><div class="cart-item-variants">${escapeHTML(variants)}<br>${escapeHTML(priceText(product.price))}</div>
          <div class="cart-item-controls"><button data-cart-action="minus" data-key="${escapeHTML(item.key)}" aria-label="Disminuir cantidad">−</button><span>${Number(item.quantity) || 1}</span><button data-cart-action="plus" data-key="${escapeHTML(item.key)}" aria-label="Aumentar cantidad">+</button></div>
        </div>
        <div><button class="cart-remove" data-cart-action="remove" data-key="${escapeHTML(item.key)}" aria-label="Eliminar ${escapeHTML(product.name)}">×</button><div class="cart-item-price">${product.price == null || product.price === "" ? "Consultar" : escapeHTML(priceText(Number(product.price) * (Number(item.quantity) || 1)))}</div></div>
      </article>`;
    }).join("");
  }
  const hasUnknownPrice = cart.some((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product && (product.price == null || product.price === "");
  });
  const subtotal = cart.reduce((sum, item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    return product && product.price != null && product.price !== "" ? sum + Number(product.price) * (Number(item.quantity) || 0) : sum;
  }, 0);
  byId("cartSubtotal").textContent = hasUnknownPrice ? "Consultar precio" : priceText(subtotal);
  byId("cartItems").querySelectorAll(".cart-item-image img").forEach(imageError);
}

function orderMessage() {
  return cart.map((item) => {
    const product = products.find((candidate) => candidate.id === item.productId);
    if (!product) return null;
    const details = [
      `${item.quantity} × ${product.name}`,
      item.options?.size && `Medida: ${item.options.size}`,
      item.options?.color && `Color: ${item.options.color}`,
      `Precio: ${priceText(product.price)}`
    ].filter(Boolean);
    return `• ${details.join(" | ")}`;
  }).filter(Boolean).join("\n");
}

function whatsappUrl(message) {
  const number = String(settings.whatsapp || "").replace(/\D/g, "");
  if (!number) {
    showToast("El WhatsApp oficial aún no está configurado. Puedes agregarlo desde Administración.");
    return null;
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function renderAdminList() {
  byId("adminProductCount").textContent = `${products.length} productos`;
  byId("adminProductList").innerHTML = products.map((product) => {
    const photo = productPhotos(product)[0];
    return `<div class="admin-product-row"><img src="${photo ? escapeHTML(imageSource(photo)) : ""}" alt="" loading="lazy"><div><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.category || "Sin categoría")} · ${escapeHTML(priceText(product.price))}</small></div><div class="admin-row-actions"><button data-admin-action="edit" data-id="${escapeHTML(product.id)}">Editar</button><button data-admin-action="delete" data-id="${escapeHTML(product.id)}" aria-label="Eliminar ${escapeHTML(product.name)}">×</button></div></div>`;
  }).join("");
  byId("adminProductList").querySelectorAll("img").forEach(imageError);
}

function renderAdminPhotos() {
  byId("adminPhotoList").innerHTML = draftPhotos.map((photo, index) => `<div class="admin-photo"><img src="${escapeHTML(imageSource(photo))}" alt="Fotografía ${index + 1}"><div class="admin-photo-controls"><button type="button" data-photo-action="primary" data-index="${index}" aria-label="Usar como fotografía principal" title="Usar como principal">★</button><button type="button" data-photo-action="up" data-index="${index}" aria-label="Mover fotografía arriba" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-photo-action="down" data-index="${index}" aria-label="Mover fotografía abajo" ${index === draftPhotos.length - 1 ? "disabled" : ""}>↓</button><button type="button" data-photo-action="remove" data-index="${index}" aria-label="Eliminar fotografía">×</button></div><small>${index === 0 ? "Principal" : `Foto ${index + 1}`}</small></div>`).join("");
  byId("adminPhotoList").querySelectorAll("img").forEach(imageError);
}

function resetAdminForm() {
  byId("productForm").reset();
  byId("editId").value = "";
  draftPhotos = [];
  renderAdminPhotos();
  byId("saveProduct").textContent = "Guardar producto";
  byId("cancelEdit").hidden = true;
}

function editProduct(id) {
  const product = products.find((candidate) => candidate.id === id);
  if (!product) return;
  byId("editId").value = product.id;
  byId("adminName").value = product.name || "";
  byId("adminCategory").value = product.category || "";
  byId("adminDescription").value = product.description || "";
  byId("adminPrice").value = product.price ?? "";
  byId("adminAvailability").value = product.availability || "";
  byId("adminSizes").value = (product.sizes || []).join(", ");
  byId("adminColors").value = (product.colors || []).join(", ");
  byId("adminMaterial").value = product.material || "";
  draftPhotos = [...productPhotos(product)];
  renderAdminPhotos();
  byId("saveProduct").textContent = "Guardar cambios";
  byId("cancelEdit").hidden = false;
  byId("productForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

function parseList(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}

function readFileAsData(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error(`${file.name} no es una imagen.`));
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxDimension = 1800;
      const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("No se pudo preparar la fotografía."));
        return;
      }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error("No se pudo optimizar la fotografía."));
          return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve({ data: reader.result, name: file.name });
        reader.onerror = () => reject(reader.error || new Error(`No se pudo leer ${file.name}.`));
        reader.readAsDataURL(blob);
      }, "image/webp", 0.86);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`No se pudo abrir ${file.name}.`));
    };
    image.src = objectUrl;
  });
}

function saveProduct(event) {
  event.preventDefault();
  const name = byId("adminName").value.trim();
  const category = byId("adminCategory").value.trim();
  if (!name || !category) {
    showToast("El nombre y la categoría son obligatorios.");
    return;
  }
  const editId = byId("editId").value;
  const existing = products.find((product) => product.id === editId);
  const duplicate = products.find((product) => product.id !== editId && product.name.trim().toLocaleLowerCase("es") === name.toLocaleLowerCase("es"));
  if (duplicate) {
    showToast(`Ya existe "${duplicate.name}". Edita ese producto para evitar duplicados.`);
    return;
  }
  const newProduct = {
    ...(existing || {}),
    id: existing?.id || `product-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    category,
    description: byId("adminDescription").value.trim(),
    price: byId("adminPrice").value === "" ? null : Number(byId("adminPrice").value),
    availability: byId("adminAvailability").value || null,
    sizes: parseList(byId("adminSizes").value),
    colors: parseList(byId("adminColors").value),
    material: byId("adminMaterial").value.trim(),
    photos: draftPhotos,
    createdAt: existing?.createdAt || Date.now()
  };
  if (newProduct.price !== null && (!Number.isFinite(newProduct.price) || newProduct.price < 0)) {
    showToast("Ingresa un precio válido o deja el campo vacío.");
    return;
  }
  const next = existing ? products.map((product) => product.id === editId ? newProduct : product) : [...products, newProduct];
  if (!saveStored(STORAGE.products, next)) return;
  products = next;
  resetAdminForm();
  renderAll();
  showToast(existing ? "Producto actualizado." : "Producto agregado.");
}

function saveSettings() {
  const whatsapp = byId("adminWhatsapp").value.replace(/\D/g, "") || DEFAULT_WHATSAPP;
  const instagram = byId("adminInstagram").value.trim();
  const currency = byId("adminCurrency").value.trim().toUpperCase() || "MXN";
  if (instagram && !/^https?:\/\//i.test(instagram)) {
    showToast("Ingresa la URL completa de Instagram, empezando por https://");
    return;
  }
  if (currency && !/^[A-Z]{3}$/.test(currency)) {
    showToast("Usa el código oficial de moneda de tres letras o deja el campo vacío.");
    return;
  }
  if (currency) {
    try {
      new Intl.NumberFormat("es", { style: "currency", currency });
    } catch (error) {
      showToast("Ese código de moneda no es válido.");
      return;
    }
  }
  const next = { whatsapp, instagram, currency };
  if (!saveStored(STORAGE.settings, next)) return;
  settings = next;
  renderContact();
  showToast("Datos de contacto guardados en este navegador.");
}

function renderContact() {
  const links = [];
  const number = String(settings.whatsapp || DEFAULT_WHATSAPP).replace(/\D/g, "");
  const whatsappLink = `https://wa.me/${number}`;
  if (number) links.push(`<a href="${escapeHTML(whatsappLink)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>`);
  if (settings.instagram) links.push(`<a href="${escapeHTML(settings.instagram)}" target="_blank" rel="noopener noreferrer">Instagram ↗</a>`);
  byId("socialLinks").innerHTML = links.join("");
  byId("contactButton").textContent = number ? "Escríbenos por WhatsApp ↗" : "Consultar productos ↗";
  byId("whatsappBubble").href = `${whatsappLink}?text=${encodeURIComponent("Hola, quisiera información sobre los productos VAXSPORT.")}`;
  byId("adminWhatsapp").value = number;
  byId("adminInstagram").value = settings.instagram || "";
  byId("adminCurrency").value = settings.currency || "";
}

function openCart() {
  byId("cartDrawer").classList.add("open");
  byId("cartDrawer").setAttribute("aria-hidden", "false");
  byId("drawerBackdrop").classList.add("open");
  document.body.classList.add("locked");
}

function closeCart() {
  if (byId("cartDrawer").contains(document.activeElement)) byId("cartOpen").focus();
  byId("cartDrawer").classList.remove("open");
  byId("cartDrawer").setAttribute("aria-hidden", "true");
  byId("drawerBackdrop").classList.remove("open");
  if (!document.querySelector(".overlay.open")) document.body.classList.remove("locked");
}

function renderAll() {
  renderFilters();
  renderProducts();
  renderCart();
  renderAdminList();
  renderContact();
}

function wireEvents() {
  ["searchInput", "categoryFilter", "colorFilter", "sizeFilter", "availabilityFilter", "sortFilter", "minPrice", "maxPrice"].forEach((id) => byId(id).addEventListener("input", renderProducts));
  byId("clearFilters").addEventListener("click", () => {
    ["searchInput", "categoryFilter", "colorFilter", "sizeFilter", "availabilityFilter", "minPrice", "maxPrice"].forEach((id) => { byId(id).value = ""; });
    byId("sortFilter").value = "featured";
    renderProducts();
  });
  document.querySelectorAll("[data-category-link]").forEach((link) => link.addEventListener("click", () => {
    byId("categoryFilter").value = link.dataset.categoryLink;
    renderProducts();
    byId("mainNav").classList.remove("open");
    byId("menuToggle").setAttribute("aria-expanded", "false");
  }));
  byId("productGrid").addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-open-product]");
    if (trigger) openProduct(trigger.dataset.openProduct);
  });
  byId("productGrid").addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.key === " ") && event.target.matches(".product-picture")) {
      event.preventDefault();
      openProduct(event.target.dataset.openProduct);
    }
  });
  byId("thumbnailRow").addEventListener("click", (event) => {
    const button = event.target.closest("[data-photo-index]");
    if (button) { activePhotoIndex = Number(button.dataset.photoIndex); renderGallery(); }
  });
  byId("galleryPrev").addEventListener("click", () => changePhoto(-1));
  byId("galleryNext").addEventListener("click", () => changePhoto(1));
  byId("zoomOpen").addEventListener("click", () => {
    byId("zoomImage").src = byId("detailImage").src;
    byId("zoomImage").alt = byId("detailImage").alt;
    openOverlay("zoomOverlay");
  });
  byId("quantityMinus").addEventListener("click", () => { byId("detailQuantity").value = Math.max(1, Number(byId("detailQuantity").value) - 1); });
  byId("quantityPlus").addEventListener("click", () => { byId("detailQuantity").value = Math.max(1, Number(byId("detailQuantity").value) + 1); });
  byId("addToCart").addEventListener("click", () => {
    if (!activeProduct) return;
    const options = selectedOptions();
    const missing = [...byId("optionFields").querySelectorAll("select")].find((select) => !select.value);
    if (missing) { showToast(`Selecciona ${missing.getAttribute("aria-label").toLocaleLowerCase("es")} para continuar.`); missing.focus(); return; }
    const quantity = Math.floor(Number(byId("detailQuantity").value));
    if (!Number.isFinite(quantity) || quantity < 1) { showToast("La cantidad debe ser al menos 1."); return; }
    addToCart(activeProduct, options, quantity);
  });
  byId("detailWhatsapp").addEventListener("click", () => {
    if (!activeProduct) return;
    const options = selectedOptions();
    const variantText = [options.size && `Medida: ${options.size}`, options.color && `Color: ${options.color}`].filter(Boolean).join(" | ");
    const url = whatsappUrl(`Hola, me interesa ${activeProduct.name}${variantText ? ` (${variantText})` : ""}. ¿Me comparten precio y disponibilidad?`);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  });
  document.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => closeOverlay(button.dataset.close)));
  document.querySelectorAll(".overlay").forEach((overlay) => overlay.addEventListener("click", (event) => { if (event.target === overlay) closeOverlay(overlay.id); }));
  byId("cartOpen").addEventListener("click", openCart);
  byId("cartClose").addEventListener("click", closeCart);
  byId("drawerBackdrop").addEventListener("click", closeCart);
  byId("cartItems").addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;
    const item = cart.find((entry) => entry.key === button.dataset.key);
    if (button.dataset.cartAction === "remove") cart = cart.filter((entry) => entry.key !== button.dataset.key);
    else if (item) item.quantity = Math.max(1, Number(item.quantity) + (button.dataset.cartAction === "plus" ? 1 : -1));
    if (saveStored(STORAGE.cart, cart)) renderCart();
  });
  byId("checkoutButton").addEventListener("click", () => {
    if (!cart.length) { showToast("Agrega algún producto antes de continuar."); return; }
    const url = whatsappUrl(`Hola, quiero consultar este pedido:\n${orderMessage()}\n\n¿Me confirman disponibilidad y total?`);
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  });
  byId("adminOpen").addEventListener("click", () => openOverlay("adminOverlay"));
  byId("productForm").addEventListener("submit", saveProduct);
  byId("cancelEdit").addEventListener("click", resetAdminForm);
  byId("adminPhotoList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-photo-action]");
    if (!button || button.disabled) return;
    const index = Number(button.dataset.index);
    if (button.dataset.photoAction === "remove") draftPhotos.splice(index, 1);
    if (button.dataset.photoAction === "primary") draftPhotos.unshift(...draftPhotos.splice(index, 1));
    if (button.dataset.photoAction === "up" && index > 0) [draftPhotos[index - 1], draftPhotos[index]] = [draftPhotos[index], draftPhotos[index - 1]];
    if (button.dataset.photoAction === "down" && index < draftPhotos.length - 1) [draftPhotos[index + 1], draftPhotos[index]] = [draftPhotos[index], draftPhotos[index + 1]];
    renderAdminPhotos();
  });
  byId("adminPhotos").addEventListener("change", async (event) => {
    const files = [...event.target.files];
    if (!files.length) return;
    try {
      const uploads = await Promise.all(files.map(readFileAsData));
      draftPhotos.push(...uploads);
      renderAdminPhotos();
    } catch (error) {
      console.error("No se pudieron cargar las fotografías.", error);
      showToast("No se pudo leer una fotografía. Intenta con otro archivo.");
    }
    event.target.value = "";
  });
  byId("adminProductList").addEventListener("click", (event) => {
    const button = event.target.closest("[data-admin-action]");
    if (!button) return;
    if (button.dataset.adminAction === "edit") editProduct(button.dataset.id);
    if (button.dataset.adminAction === "delete") {
      const product = products.find((candidate) => candidate.id === button.dataset.id);
      if (!product || !window.confirm(`¿Eliminar "${product.name}" del catálogo?`)) return;
      const next = products.filter((candidate) => candidate.id !== product.id);
      if (!saveStored(STORAGE.products, next)) return;
      products = next;
      cart = cart.filter((item) => item.productId !== product.id);
      if (!saveStored(STORAGE.cart, cart)) return;
      renderAll();
      showToast("Producto eliminado.");
    }
  });
  byId("saveSettings").addEventListener("click", saveSettings);
  byId("contactButton").addEventListener("click", (event) => {
    if (!settings.whatsapp) { event.preventDefault(); showToast("El WhatsApp oficial aún no está configurado."); }
    else { event.preventDefault(); const url = whatsappUrl("Hola, quisiera consultar sobre los productos VAXSPORT."); if (url) window.open(url, "_blank", "noopener,noreferrer"); }
  });
  byId("menuToggle").addEventListener("click", () => {
    const nav = byId("mainNav");
    const open = nav.classList.toggle("open");
    byId("menuToggle").setAttribute("aria-expanded", String(open));
  });
  byId("mobileAdminOpen").addEventListener("click", (event) => {
    event.preventDefault();
    byId("mainNav").classList.remove("open");
    byId("menuToggle").setAttribute("aria-expanded", "false");
    openOverlay("adminOverlay");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const overlays = [...document.querySelectorAll(".overlay.open")];
      if (overlays.length) closeOverlay(overlays[overlays.length - 1].id);
      else closeCart();
    }
    if (activeProduct && byId("productOverlay").classList.contains("open") && event.key === "ArrowRight") changePhoto(1);
    if (activeProduct && byId("productOverlay").classList.contains("open") && event.key === "ArrowLeft") changePhoto(-1);
  });
}

byId("year").textContent = String(new Date().getFullYear());
wireEvents();
renderAll();
