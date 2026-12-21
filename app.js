import {
  getMetadata,
  getRequests,
  getRequestDetails,
  createRequest,
} from "./api.js";

let category = "flight";
let status = "unread";
let page = 1;
let pageSize = 10;

// نمایش درخواست‌ها
async function loadRequests() {
  const list = document.getElementById("requestList");

  list.innerHTML = "Loading...";

  try {
    const params = {
      category: category,
      unread: status === "unread" ? true : undefined,
      status: status === "unread" ? undefined : status,
      priority: document.getElementById("priority").value,
      type: document.getElementById("type").value,
      reference: document.getElementById("reference").value,
      fromDate: document.getElementById("fromDate").value,
      toDate: document.getElementById("toDate").value,
      page: page,
      pageSize: pageSize,
      sortBy: document.getElementById("sortBy").value,
      sortDirection: document.getElementById("sortDirection").value,
    };

    const data = await getRequests(params);
    const requests = data.items || [];

    list.innerHTML = "";

    requests.forEach(function (request) {
      list.innerHTML += `
        <div class="request">
          <h3>${request.subject || "Support Request"}</h3>
          <p>Reference: ${request.reference || "-"}</p>
          <p>Status: ${request.status || "-"}</p>
          <p>Priority: ${request.priority || "-"}</p>
          <button data-detail="${request.reference}">Details</button>
        </div>
      `;
    });

    if (requests.length === 0) {
      list.innerHTML = "No requests found.";
    }

    document.getElementById("totalCount").textContent =
      data.pagination?.totalItems || requests.length;

    document.getElementById("paginationInfo").textContent = "Page " + page;
  } catch (error) {
    list.innerHTML = "Error loading requests.";
    console.log(error);
  }
}

// دریافت انواع درخواست‌ها
async function loadMetadata() {
  try {
    const data = await getMetadata();
    const types = data.types || data.requestTypes || [];
    const select = document.getElementById("type");

    types.forEach(function (item) {
      const option = document.createElement("option");

      option.value = typeof item === "string" ? item : item.value || item.code;
      option.textContent =
        typeof item === "string" ? item : item.label || item.name;

      select.appendChild(option);
    });
  } catch (error) {
    console.log(error);
  }
}

// انتخاب دسته‌بندی
document
  .getElementById("categories")
  .addEventListener("click", function (event) {
    const button = event.target.closest("[data-category]");

    if (!button) return;

    category = button.dataset.category;
    page = 1;
    loadRequests();
  });

// انتخاب وضعیت
document
  .querySelector(".status-tabs")
  .addEventListener("click", function (event) {
    const button = event.target.closest("[data-status]");

    if (!button) return;

    status = button.dataset.status;
    page = 1;
    loadRequests();
  });

// جستجو
document.getElementById("searchBtn").addEventListener("click", function () {
  page = 1;
  loadRequests();
});

// پاک کردن فیلترها
document.getElementById("resetBtn").addEventListener("click", function () {
  document.getElementById("priority").value = "";
  document.getElementById("type").value = "";
  document.getElementById("reference").value = "";
  document.getElementById("fromDate").value = "";
  document.getElementById("toDate").value = "";

  page = 1;
  loadRequests();
});

// مرتب‌سازی
document.getElementById("sortBy").addEventListener("change", function () {
  page = 1;
  loadRequests();
});

document
  .getElementById("sortDirection")
  .addEventListener("change", function () {
    page = 1;
    loadRequests();
  });

// تعداد درخواست‌ها در صفحه
document
  .getElementById("pageSize")
  .addEventListener("change", function (event) {
    pageSize = Number(event.target.value);
    page = 1;
    loadRequests();
  });

// جزئیات درخواست
document
  .getElementById("requestList")
  .addEventListener("click", async function (event) {
    const button = event.target.closest("[data-detail]");

    if (!button) return;

    try {
      const data = await getRequestDetails(button.dataset.detail);
      const request = data.data || data;

      document.getElementById("detailContent").innerHTML = `
      <h2>${request.subject || "Request Details"}</h2>
      <p>Reference: ${request.reference || "-"}</p>
      <p>Status: ${request.status || "-"}</p>
      <p>Priority: ${request.priority || "-"}</p>
      <p>${request.description || ""}</p>
    `;

      document.getElementById("detailDialog").showModal();
    } catch (error) {
      alert("Could not load details.");
    }
  });

// درخواست جدید
document.getElementById("new-request").addEventListener("click", function () {
  document.getElementById("newRequestDialog").showModal();
});

// بستن پنجره
document.querySelectorAll("[data-close]").forEach(function (button) {
  button.addEventListener("click", function () {
    button.closest("dialog").close();
  });
});

// ثبت درخواست
document
  .getElementById("newRequestForm")
  .addEventListener("submit", async function (event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    const request = Object.fromEntries(formData);

    try {
      await createRequest(request);

      document.getElementById("formMessage").textContent =
        "Request submitted successfully.";

      event.target.reset();
    } catch (error) {
      document.getElementById("formMessage").textContent = "Request failed.";
    }
  });

// شروع برنامه
loadMetadata();
loadRequests();
