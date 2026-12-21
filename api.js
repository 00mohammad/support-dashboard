
const API = "https://ababilb2b.ir/api/mock/support";

// دریافت اطلاعات از API
async function getData(url) {
  const response = await fetch(API + url);

  if (!response.ok) {
    throw new Error("خطا در دریافت اطلاعات");
  }

  return await response.json();
}

// دریافت دسته‌بندی‌ها
export function getMetadata() {
  return getData("/metadata");
}

// دریافت درخواست‌ها
export function getRequests(params = {}) {
  const query = new URLSearchParams();

  for (const key in params) {
    if (
      params[key] !== undefined &&
      params[key] !== null &&
      params[key] !== ""
    ) {
      query.append(key, params[key]);
    }
  }

  return getData("/requests?" + query.toString());
}

// دریافت جزئیات درخواست
export function getRequestDetails(reference) {
  return getData("/requests/" + encodeURIComponent(reference));
}

// ثبت درخواست جدید
export function createRequest(data) {
  return fetch(API + "/requests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  }).then(function (response) {
    if (!response.ok) {
      throw new Error("ثبت درخواست ناموفق بود");
    }

    return response.json();
  });
}
