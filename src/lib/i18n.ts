export type Lang = "en" | "zh" | "my";

export const SUPPORTED_LANGS: Lang[] = ["en", "zh", "my"];

export const LANG_COOKIE_NAME = "qr_menu_lang";

export const LANG_NATIVE_LABELS: Record<Lang, string> = {
  en: "EN",
  zh: "中文",
  my: "မြန်မာ",
};

export function normalizeLang(value: string | undefined | null): Lang {
  if (value === "zh" || value === "my" || value === "en") return value;
  return "en";
}

/**
 * Context-aware, natural translations across English, Simplified Chinese, and Burmese.
 * Keeps terminology uniform per role and avoids literal word-by-word phrasing.
 */
export const TRANSLATIONS = {
  en: {
    common: {
      appName: "Restaurant Ordering Portal",
      backToHome: "Back to Home",
      loading: "Loading...",
      cancel: "Cancel",
      close: "Close",
      save: "Save",
      delete: "Delete",
      edit: "Edit",
      add: "Add",
      search: "Search",
      refresh: "Refresh",
      signIn: "Sign In",
      signOut: "Sign Out",
      teamSignIn: "Team Sign In",
      subtotal: "Subtotal",
      tax: "Tax (8%)",
      total: "Total",
      freeZero: "Free ($0.00)",
      each: "each",
      notePrefix: "Note",
      copied: "Copied",
      copy: "Copy",
      open: "Open",
      downloadPng: "Download PNG",
      active: "Active",
      inactive: "Inactive",
      paused: "Paused",
      expired: "Expired",
      usedUp: "Used Up",
      decreaseQty: "Decrease quantity",
      increaseQty: "Increase quantity",
    },
    home: {
      title: "Restaurant Ordering Portal",
      subtitle:
        "Table-side QR dining, temporary online ordering codes, live kitchen dispatch, and receipt management.",
      guestTitle: "Guest Ordering",
      guestDesc:
        "Dine-in guests scan the permanent QR code on their table. Online pickup and delivery orders use a time-limited QR code shared by the restaurant.",
      sessionIsolated: "Session-isolated per dining party",
      staffTitle: "Staff Workbench",
      staffDesc:
        "Receive table and online orders in real time, advance kitchen status, settle bills, and print thermal receipts.",
      openStaffPortal: "Open Staff Portal",
      ownerTitle: "Owner Console",
      ownerDesc:
        "Manage menu categories and dishes, generate permanent table QR codes, and issue expiring or single-use online ordering QR codes.",
      openOwnerConsole: "Open Owner Console",
    },
    login: {
      title: "Team Sign In",
      subtitle: "Access Staff Workbench or Owner Console",
      username: "Username",
      usernamePlaceholder: "Enter username",
      password: "Password",
      passwordPlaceholder: "Enter password",
      signingIn: "Signing in...",
      signInFailed: "Sign in failed",
      networkError: "Network error. Please try again.",
      demoTitle: "Demo Access (one-click sign in):",
      demoStaff: "Demo Staff",
      demoOwner: "Demo Owner",
    },
    gates: {
      tableUnavailableTitle: "Table Unavailable",
      tableUnavailableDesc:
        "This table QR code is currently inactive. Please ask a staff member for assistance.",
      onlineUnavailableTitle: "Ordering Link Unavailable",
      onlineExpiredDesc:
        "This online ordering QR code has expired. Please request a new one from the restaurant.",
      onlineUsedUpDesc:
        "This online ordering QR code has already been used. Please request a new one from the restaurant.",
      onlineInactiveDesc:
        "This online ordering link is no longer active. Please contact the restaurant for a valid QR code.",
      scanQrTitle: "Scan QR to Order Online",
      scanQrDesc:
        "Online ordering requires an active QR code from the restaurant. Please scan the latest QR code provided by our team.",
    },
    customer: {
      menuTitle: "Menu",
      orderOnlineTitle: "Order Online",
      dineInSubtitle: "Order directly to your table",
      pickupSubtitle: "Ready in ~15–20 mins",
      deliverySubtitle: "Delivered in ~30–40 mins",
      myOrders: "My Orders",
      selfPickup: "Self Pickup",
      deliveryFree: "Delivery (Free)",
      pickupShort: "Pickup",
      deliveryShort: "Delivery",
      searchPlaceholder: "Search dishes or tags...",
      allCategories: "All",
      noDishesTitle: "No matching dishes found",
      noDishesDesc: "Try clearing your search or switching categories.",
      soldOut: "Sold Out",
      unavailable: "Unavailable",
      addBtn: "Add",
      viewOrder: "View Order",
      yourOrderTable: "Your Order",
      yourPickupOrder: "Your Pickup Order",
      yourDeliveryOrder: "Your Delivery Order",
      contactAndPickup: "Contact & Pickup Details",
      contactAndDelivery: "Contact & Delivery Details",
      fullName: "Full Name *",
      fullNamePlaceholder: "e.g., Alex Chen",
      phoneNumber: "Phone Number *",
      phonePlaceholder: "e.g., (555) 234-5678",
      pickupTimeLabel: "Pickup Time",
      deliveryAddressLabel: "Delivery Address *",
      deliveryAddressPlaceholder: "Street, apt/suite & drop-off notes...",
      kitchenNoteLabel: "Kitchen Note (Optional)",
      kitchenNotePlaceholder: "Allergies, cutlery requests, or pacing...",
      specialNotePlaceholder: "Special note (e.g., no onions)...",
      deliveryFee: "Delivery Fee",
      totalPayPickup: "Total (Pay at Pickup)",
      totalPayDelivery: "Total (Pay on Delivery)",
      totalPayCounter: "Total (Pay at Counter)",
      placeOrder: "Place Order",
      sendingToKitchen: "Sending to Kitchen...",
      errorSummaryTitle: "Please check the following before placing your order:",
      errNameRequired: "Please enter your name",
      errPhoneRequired: "Please enter your phone number",
      errPhoneInvalid: "Please enter a valid phone number (at least 6 digits)",
      errAddressRequired: "Please enter your delivery address",
      errNetworkPlaceOrder: "Network error while placing order",
      myOnlineOrders: "My Online Orders",
      tableOrders: "Table Orders",
      liveStatusNote: "Live kitchen status updates automatically",
      orderSentBannerPrefix: "Order",
      orderSentBannerSuffix: "sent to the kitchen!",
      noOnlineOrders: "No online orders placed from this browser yet.",
      noTableOrders: "No orders placed for this table yet.",
      pickupWindow: "Pickup window",
      totalInclTax: "Total (incl. tax)",
      pickupAsap: "ASAP (15-20 mins)",
      pickup30m: "In 30 mins",
      pickup45m: "In 45 mins",
      pickup1h: "In 1 hour",
    },
    staff: {
      title: "Staff Workbench",
      signedInAs: "Signed in as",
      ownerShort: "Owner",
      ownerConsole: "Owner Console",
      liveOrders: "Live Orders",
      newBadge: "new",
      receiptsTab: "Receipts",
      allChannels: "All Channels",
      dineInChannel: "Dine-In",
      pickupChannel: "Online Pickup",
      deliveryChannel: "Online Delivery",
      searchOrdersPlaceholder: "Search customer, phone, order #...",
      statusAllActive: "All Active",
      statusPending: "Pending",
      statusAccepted: "Accepted",
      statusPreparing: "Preparing",
      statusReadyServed: "Ready / Served",
      statusPaid: "Paid",
      statusAllOrders: "All Orders",
      noOrdersTitle: "No orders in this view",
      noOrdersDesc: "New table QR and online orders will appear here automatically.",
      onlineGuest: "Online Guest",
      pickupAt: "Pickup",
      deliverTo: "Deliver to",
      kitchenNote: "Kitchen Note",
      acceptOrder: "Accept Order",
      startPreparing: "Start Preparing",
      markReady: "Mark Ready",
      outForDelivery: "Out for Delivery",
      markServed: "Mark Served",
      checkoutAndReceipt: "Checkout & Receipt",
      viewReceipt: "View Receipt",
      searchReceiptsPlaceholder: "Search receipt #, customer, or table...",
      noReceiptsYet: "No receipts issued yet.",
      byCashier: "By",
      viewPrintReceipt: "View & Print Receipt",
      colReceiptNo: "Receipt #",
      colTableChannel: "Table / Channel",
      colMethod: "Method",
      colIssuedBy: "Issued By",
      colTime: "Time",
      colTotal: "Total",
      colAction: "Action",
      receiptBtn: "Receipt",
      checkoutTitle: "Checkout",
      consolidatingPrefix: "Consolidating",
      consolidatingSuffix: "unpaid order(s)",
      amountDue: "Amount Due",
      paymentMethod: "Payment Method",
      payCash: "Cash",
      payCard: "Card",
      payQr: "QR Pay",
      confirmCheckout: "Confirm Payment & Issue Receipt",
      issuingReceipt: "Issuing Receipt...",
      receiptPreview: "Customer Receipt Preview",
      receiptHeader: "DINING RECEIPT",
      receiptNo: "Receipt:",
      receiptTable: "Table:",
      receiptChannel: "Channel:",
      receiptQrSource: "QR Source:",
      receiptCustomer: "Customer:",
      receiptPhone: "Phone:",
      receiptPickup: "Pickup:",
      receiptAddress: "Address:",
      receiptDate: "Date:",
      receiptCashier: "Cashier:",
      receiptTotalUpper: "TOTAL",
      receiptPaidVia: "PAID VIA",
      receiptThanks: "Thank you for dining with us!",
      printReceipt: "Print Receipt",
    },
    owner: {
      title: "Owner Console",
      signedInAs: "Signed in as",
      staffShort: "Staff",
      staffWorkbench: "Staff Workbench",
      menuManagementTab: "Menu Management",
      tablesQrTab: "Tables & QR Codes",
      kpiRevenue: "Total Settled Revenue",
      kpiOpenOrders: "Open Orders",
      kpiMenuDishes: "Menu Dishes",
      kpiActiveTables: "Active Tables",
      categories: "Categories",
      allCategories: "All Categories",
      newCategory: "New Category",
      categoryPlaceholder: "e.g., Specials",
      menuItemsTitle: "Menu Items",
      addDish: "Add Dish",
      noDishesInCategory: "No dishes in this category yet.",
      inStock: "In Stock",
      soldOut: "Sold Out",
      tempOnlineQrTitle: "Temporary Online QR Codes",
      tempOnlineQrDesc:
        "Issue time-limited or single-use QR codes for online pickup & delivery orders",
      issueOnlineQr: "Issue Online QR",
      noOnlineQrs:
        'No temporary Online QR codes issued yet. Click "Issue Online QR" to generate a time-limited or single-use code.',
      uses: "Uses",
      unlimited: "unlimited",
      exp: "Exp",
      tablesQrTitle: "Dining Tables & QR Codes",
      tablesQrDesc: "Download or open each table's permanent QR ordering link",
      addTable: "Add Table",
      seats: "seats",
      activeOrdersCount: "active order(s)",
      editDishModalTitle: "Edit Dish",
      addDishModalTitle: "Add New Dish",
      dishNameLabel: "Dish Name",
      dishNamePlaceholder: "e.g., Truffle Mushroom Pasta",
      categoryLabel: "Category",
      priceLabel: "Price (USD)",
      tagsLabel: "Tags (comma-separated)",
      tagsPlaceholder: "Spicy, Popular, Vegan",
      imageUrlLabel: "Image URL (optional)",
      imageUrlPlaceholder: "https://...",
      descriptionLabel: "Description",
      descriptionPlaceholder: "Short appetizing description...",
      availableForOrdering: "Available for ordering",
      saveChanges: "Save Changes",
      createDish: "Create Dish",
      addTableModalTitle: "Add Dining Table",
      tableCodeLabel: "Table Code",
      tableCodePlaceholder: "e.g., T7",
      tableNameLabel: "Display Name",
      tableNamePlaceholder: "e.g., Table 7",
      seatsLabel: "Seats",
      createTableQr: "Create Table & QR Code",
      issueQrModalTitle: "Issue Online QR",
      qrLabelInput: "Label (Printed on QR) *",
      qrLabelPlaceholder: "e.g., Customer Order, VIP Takeout",
      expiresAfter: "Expires After",
      usageLimit: "Usage Limit",
      singleUse: "Single-use (1 order)",
      fiveOrders: "5 orders",
      twentyOrders: "20 orders",
      unlimitedWithinExpiry: "Unlimited (until expiry)",
      mins30: "30 minutes",
      hours2: "2 hours",
      hours12: "12 hours",
      hours24: "24 hours",
      days7: "7 days",
      qrNoteLabel: "Subtitle / Note on QR (Optional)",
      qrNotePlaceholder: "e.g., Scan for Pickup & Free Delivery",
      createLabeledQr: "Create Labeled Online QR",
      langTabHint: "Fill any languages below. Empty languages fall back to the primary text.",
      primaryNameRequired: "Please enter a name in at least one language.",
      editCategoryModalTitle: "Edit Category",
      addCategoryModalTitle: "New Category",
      categoryNameLabel: "Category Name",
      saveCategory: "Save Category",
      createCategory: "Create Category",
      filledCount: "langs filled",
    },
    channels: {
      DINE_IN: "Dine-In",
      PICKUP: "Pickup",
      DELIVERY: "Delivery",
    },
    statuses: {
      PENDING: "Pending",
      ACCEPTED: "Accepted",
      PREPARING: "Preparing",
      SERVED_DINE_IN: "Served",
      SERVED_PICKUP: "Ready for Pickup",
      SERVED_DELIVERY: "Out for Delivery",
      PAID: "Paid",
      CANCELLED: "Cancelled",
    },
  },
  zh: {
    common: {
      appName: "餐厅扫码与在线点餐系统",
      backToHome: "返回首页",
      loading: "加载中...",
      cancel: "取消",
      close: "关闭",
      save: "保存",
      delete: "删除",
      edit: "编辑",
      add: "添加",
      search: "搜索",
      refresh: "刷新",
      signIn: "登录",
      signOut: "退出登录",
      teamSignIn: "员工登录",
      subtotal: "小计",
      tax: "税费 (8%)",
      total: "合计",
      freeZero: "免费 ($0.00)",
      each: "每份",
      notePrefix: "备注",
      copied: "已复制",
      copy: "复制链接",
      open: "打开",
      downloadPng: "下载二维码",
      active: "启用中",
      inactive: "已停用",
      paused: "已暂停",
      expired: "已过期",
      usedUp: "已用完",
      decreaseQty: "减少数量",
      increaseQty: "增加数量",
    },
    home: {
      title: "餐厅扫码与在线点餐系统",
      subtitle: "集桌台扫码堂食、限时在线下单、后厨实时接单与结账开票于一体。",
      guestTitle: "顾客点餐",
      guestDesc:
        "堂食客人请直接扫描桌面固定二维码；外卖自取或外送请扫描门店分享的限时在线二维码。",
      sessionIsolated: "按桌台就餐批次独立隔离，保障顾客隐私",
      staffTitle: "员工工作台",
      staffDesc: "实时接收堂食与在线订单、推进备餐进度、确认收款并打印热敏小票。",
      openStaffPortal: "进入员工工作台",
      ownerTitle: "店主管理后台",
      ownerDesc: "管理菜品分类与菜单、设置售罄状态、生成永久桌台码及限时/限次在线下单码。",
      openOwnerConsole: "进入店主后台",
    },
    login: {
      title: "员工登录",
      subtitle: "进入员工工作台或店主管理后台",
      username: "账号",
      usernamePlaceholder: "请输入账号",
      password: "密码",
      passwordPlaceholder: "请输入密码",
      signingIn: "正在登录...",
      signInFailed: "登录失败，请检查账号和密码",
      networkError: "网络异常，请重试",
      demoTitle: "体验账号（点击一键登录）：",
      demoStaff: "体验员工账号",
      demoOwner: "体验店主账号",
    },
    gates: {
      tableUnavailableTitle: "该桌台暂不可用",
      tableUnavailableDesc: "当前桌台二维码未启用，请联系店内工作人员协助。",
      onlineUnavailableTitle: "点餐链接已失效",
      onlineExpiredDesc: "该在线点餐二维码已过期，请联系商家重新获取。",
      onlineUsedUpDesc: "该在线点餐二维码已达到使用次数上限，请联系商家重新获取。",
      onlineInactiveDesc: "该在线点餐二维码已停用，请联系商家获取最新二维码。",
      scanQrTitle: "请扫码进行在线下单",
      scanQrDesc: "在线点餐需扫描门店提供的有效二维码进入，请联系商家获取最新点餐码。",
    },
    customer: {
      menuTitle: "菜单",
      orderOnlineTitle: "在线下单",
      dineInSubtitle: "选好菜品直接下单到桌",
      pickupSubtitle: "约 15–20 分钟可取餐",
      deliverySubtitle: "约 30–40 分钟送达",
      myOrders: "我的订单",
      selfPickup: "到店自取",
      deliveryFree: "外卖配送 (免运费)",
      pickupShort: "自取",
      deliveryShort: "外送",
      searchPlaceholder: "搜索菜品或口味标签...",
      allCategories: "全部",
      noDishesTitle: "没有找到相关菜品",
      noDishesDesc: "请尝试更换关键词或切换分类。",
      soldOut: "售罄",
      unavailable: "暂不可点",
      addBtn: "加入",
      viewOrder: "查看已选",
      yourOrderTable: "本桌点餐",
      yourPickupOrder: "自取订单确认",
      yourDeliveryOrder: "外送订单确认",
      contactAndPickup: "联系与取餐信息",
      contactAndDelivery: "联系与配送信息",
      fullName: "您的姓名 *",
      fullNamePlaceholder: "例如：陈先生",
      phoneNumber: "联系电话 *",
      phonePlaceholder: "例如：09-1234-5678",
      pickupTimeLabel: "预计取餐时间",
      deliveryAddressLabel: "配送地址 *",
      deliveryAddressPlaceholder: "街道、门牌号及配送备注...",
      kitchenNoteLabel: "整单备注（选填）",
      kitchenNotePlaceholder: "忌口、餐具需求或上菜要求...",
      specialNotePlaceholder: "单品备注（如：不要葱、少辣）...",
      deliveryFee: "配送费",
      totalPayPickup: "合计（取餐时付款）",
      totalPayDelivery: "合计（货到付款）",
      totalPayCounter: "合计（餐后前台结账）",
      placeOrder: "提交订单",
      sendingToKitchen: "正在发送至后厨...",
      errorSummaryTitle: "提交前请先完善以下信息：",
      errNameRequired: "请填写您的姓名",
      errPhoneRequired: "请填写联系电话",
      errPhoneInvalid: "请输入有效的电话号码（至少 6 位数字）",
      errAddressRequired: "请填写配送地址",
      errNetworkPlaceOrder: "网络异常，下单失败，请重试",
      myOnlineOrders: "我的在线订单",
      tableOrders: "本桌当前订单",
      liveStatusNote: "后厨备餐状态将自动实时更新",
      orderSentBannerPrefix: "订单",
      orderSentBannerSuffix: "已发送至后厨！",
      noOnlineOrders: "当前浏览器暂无在线订单记录。",
      noTableOrders: "当前桌台还没有下单记录。",
      pickupWindow: "取餐时间",
      totalInclTax: "合计（含税）",
      pickupAsap: "尽快取餐（约 15–20 分钟）",
      pickup30m: "30 分钟后",
      pickup45m: "45 分钟后",
      pickup1h: "1 小时后",
    },
    staff: {
      title: "员工工作台",
      signedInAs: "当前登录：",
      ownerShort: "后台",
      ownerConsole: "店主后台",
      liveOrders: "实时订单",
      newBadge: "新订单",
      receiptsTab: "收据记录",
      allChannels: "全部渠道",
      dineInChannel: "堂食桌台",
      pickupChannel: "到店自取",
      deliveryChannel: "外卖配送",
      searchOrdersPlaceholder: "搜索顾客姓名、电话、单号...",
      statusAllActive: "进行中",
      statusPending: "待接单",
      statusAccepted: "已接单",
      statusPreparing: "制作中",
      statusReadyServed: "待取 / 已上菜",
      statusPaid: "已结账",
      statusAllOrders: "全部订单",
      noOrdersTitle: "当前筛选下暂无订单",
      noOrdersDesc: "新的桌台扫码及在线订单会自动显示在这里。",
      onlineGuest: "在线顾客",
      pickupAt: "自取",
      deliverTo: "配送至",
      kitchenNote: "后厨备注",
      acceptOrder: "确认接单",
      startPreparing: "开始制作",
      markReady: "备餐完成",
      outForDelivery: "开始配送",
      markServed: "已上菜",
      checkoutAndReceipt: "结账并开票",
      viewReceipt: "查看收据",
      searchReceiptsPlaceholder: "搜索收据号、顾客或桌号...",
      noReceiptsYet: "暂无收据记录。",
      byCashier: "收银员：",
      viewPrintReceipt: "查看并打印收据",
      colReceiptNo: "收据号",
      colTableChannel: "桌台 / 渠道",
      colMethod: "支付方式",
      colIssuedBy: "开票人",
      colTime: "时间",
      colTotal: "金额",
      colAction: "操作",
      receiptBtn: "查看收据",
      checkoutTitle: "收款结账",
      consolidatingPrefix: "合并结算",
      consolidatingSuffix: "笔未结订单",
      amountDue: "应收金额",
      paymentMethod: "支付方式",
      payCash: "现金",
      payCard: "刷卡",
      payQr: "扫码支付",
      confirmCheckout: "确认收款并开具收据",
      issuingReceipt: "正在开具收据...",
      receiptPreview: "顾客收据预览",
      receiptHeader: "消费小票",
      receiptNo: "收据编号：",
      receiptTable: "桌台：",
      receiptChannel: "订单渠道：",
      receiptQrSource: "二维码来源：",
      receiptCustomer: "顾客：",
      receiptPhone: "电话：",
      receiptPickup: "自取时间：",
      receiptAddress: "配送地址：",
      receiptDate: "开票时间：",
      receiptCashier: "收银员：",
      receiptTotalUpper: "实付合计",
      receiptPaidVia: "支付方式：",
      receiptThanks: "感谢您的光临，期待再次为您服务！",
      printReceipt: "打印小票",
    },
    owner: {
      title: "店主管理后台",
      signedInAs: "当前登录：",
      staffShort: "工作台",
      staffWorkbench: "员工工作台",
      menuManagementTab: "菜单管理",
      tablesQrTab: "桌台与二维码",
      kpiRevenue: "已结算总营收",
      kpiOpenOrders: "进行中订单",
      kpiMenuDishes: "在库菜品数",
      kpiActiveTables: "启用桌台数",
      categories: "菜品分类",
      allCategories: "全部分类",
      newCategory: "新增分类",
      categoryPlaceholder: "例如：主厨特选",
      menuItemsTitle: "菜品列表",
      addDish: "新增菜品",
      noDishesInCategory: "该分类下暂无菜品。",
      inStock: "在售",
      soldOut: "售罄",
      tempOnlineQrTitle: "限时在线下单二维码",
      tempOnlineQrDesc: "签发带有效时间或限制下单次数的在线点餐二维码（自取/外送）",
      issueOnlineQr: "签发在线码",
      noOnlineQrs: "暂未签发临时在线二维码，点击「签发在线码」即可创建限时或单次点餐码。",
      uses: "已用",
      unlimited: "不限次数",
      exp: "到期",
      tablesQrTitle: "堂食桌台与永久二维码",
      tablesQrDesc: "查看、打开或下载各餐桌的永久点餐二维码（结账后自动清台隔离）",
      addTable: "新增桌台",
      seats: "人座",
      activeOrdersCount: "笔进行中订单",
      editDishModalTitle: "编辑菜品",
      addDishModalTitle: "新增菜品",
      dishNameLabel: "菜品名称",
      dishNamePlaceholder: "例如：黑松露奶油意面",
      categoryLabel: "所属分类",
      priceLabel: "价格 (USD)",
      tagsLabel: "标签（英文逗号分隔）",
      tagsPlaceholder: "Popular, Spicy, Vegan",
      imageUrlLabel: "图片链接（选填）",
      imageUrlPlaceholder: "https://...",
      descriptionLabel: "菜品介绍",
      descriptionPlaceholder: "简短诱人的菜品描述...",
      availableForOrdering: "上架可点（取消勾选即为售罄）",
      saveChanges: "保存修改",
      createDish: "创建菜品",
      addTableModalTitle: "新增堂食桌台",
      tableCodeLabel: "桌台编号",
      tableCodePlaceholder: "例如：T7",
      tableNameLabel: "显示名称",
      tableNamePlaceholder: "例如：7号桌",
      seatsLabel: "座位数",
      createTableQr: "创建桌台并生成二维码",
      issueQrModalTitle: "签发在线点餐二维码",
      qrLabelInput: "标签名称（会印在二维码上）*",
      qrLabelPlaceholder: "例如：门口自取码、VIP 客户单",
      expiresAfter: "有效期",
      usageLimit: "使用次数限制",
      singleUse: "一次性（仅限 1 单）",
      fiveOrders: "最多 5 单",
      twentyOrders: "最多 20 单",
      unlimitedWithinExpiry: "有效期内不限次数",
      mins30: "30 分钟",
      hours2: "2 小时",
      hours12: "12 小时",
      hours24: "24 小时",
      days7: "7 天",
      qrNoteLabel: "二维码副标题 / 备注（选填）",
      qrNotePlaceholder: "例如：扫码预约自取或免运费配送",
      createLabeledQr: "生成带标签的在线二维码",
      langTabHint: "可填写多语言版本；未填写的语种将自动回退到默认名称。",
      primaryNameRequired: "请至少填写一种语言的名称。",
      editCategoryModalTitle: "编辑分类",
      addCategoryModalTitle: "新建分类",
      categoryNameLabel: "分类名称",
      saveCategory: "保存分类",
      createCategory: "创建分类",
      filledCount: "种语言已填",
    },
    channels: {
      DINE_IN: "堂食",
      PICKUP: "自取",
      DELIVERY: "外送",
    },
    statuses: {
      PENDING: "待接单",
      ACCEPTED: "已接单",
      PREPARING: "制作中",
      SERVED_DINE_IN: "已上菜",
      SERVED_PICKUP: "可取餐",
      SERVED_DELIVERY: "配送中",
      PAID: "已结账",
      CANCELLED: "已取消",
    },
  },
  my: {
    common: {
      appName: "စားသောက်ဆိုင် QR မှာယူမှုစနစ်",
      backToHome: "ပင်မစာမျက်နှာသို့",
      loading: "ဖွင့်နေသည်...",
      cancel: "မလုပ်တော့ပါ",
      close: "ပိတ်မည်",
      save: "သိမ်းမည်",
      delete: "ဖျက်မည်",
      edit: "ပြင်မည်",
      add: "ထည့်မည်",
      search: "ရှာမည်",
      refresh: "ပြန်ဖော်မည်",
      signIn: "ဝင်မည်",
      signOut: "ထွက်မည်",
      teamSignIn: "ဝန်ထမ်း ဝင်ရောက်ရန်",
      subtotal: "မူလစျေးစုစုပေါင်း",
      tax: "အခွန် (8%)",
      total: "စုစုပေါင်း",
      freeZero: "အခမဲ့ ($0.00)",
      each: "တစ်ခုလျှင်",
      notePrefix: "မှတ်ချက်",
      copied: "ကူးယူပြီး",
      copy: "လင့်ခ်ကူးမည်",
      open: "ဖွင့်မည်",
      downloadPng: "QR ပုံသိမ်းမည်",
      active: "အသုံးပြုနိုင်သည်",
      inactive: "ပိတ်ထားသည်",
      paused: "ခေတ္တရပ်ထားသည်",
      expired: "သက်တမ်းကုန်ပြီး",
      usedUp: "အကြိမ်ပြည့်ပြီး",
      decreaseQty: "အရေအတွက် လျှော့မည်",
      increaseQty: "အရေအတွက် တိုးမည်",
    },
    home: {
      title: "စားသောက်ဆိုင် QR မှာယူမှုစနစ်",
      subtitle:
        "စားပွဲ QR ဖြင့် မှာယူခြင်း၊ အချိန်ကန့်သတ် အွန်လိုင်း QR၊ မီးဖိုချောင် အော်ဒါစီမံခြင်းနှင့် ငွေရှင်းပြေစာစနစ်။",
      guestTitle: "ဧည့်သည် မှာယူရန်",
      guestDesc:
        "ဆိုင်တွင်းစားသုံးသူများသည် စားပွဲပေါ်ရှိ အမြဲတမ်း QR ကို စကန်ဖတ်ပါ။ အွန်လိုင်းမှ မှာယူလိုပါက ဆိုင်မှပေးသော အချိန်ကန့်သတ် QR ကို စကန်ဖတ်ပါ။",
      sessionIsolated: "စားပွဲတစ်ဝိုင်းချင်းစီအလိုက် အချက်အလက် သီးခြားခွဲထားသည်",
      staffTitle: "ဝန်ထမ်း စီမံခန့်ခွဲမှု",
      staffDesc:
        "စားပွဲနှင့် အွန်လိုင်းအော်ဒါများကို တိုက်ရိုက်လက်ခံပြီး ချက်ပြုတ်မှုအခြေအနေပြောင်းခြင်းနှင့် ပြေစာထုတ်ခြင်း။",
      openStaffPortal: "ဝန်ထမ်းစာမျက်နှာ ဖွင့်မည်",
      ownerTitle: "ဆိုင်ရှင် စီမံခန့်ခွဲမှု",
      ownerDesc:
        "ဟင်းလျာမီနူးများ စီမံခြင်း၊ ပစ္စည်းကုန်/ရှိ ပြောင်းခြင်း၊ စားပွဲ QR နှင့် အွန်လိုင်း QR အသစ်များ ထုတ်ပေးခြင်း။",
      openOwnerConsole: "ဆိုင်ရှင်စာမျက်နှာ ဖွင့်မည်",
    },
    login: {
      title: "ဝန်ထမ်း ဝင်ရောက်ရန်",
      subtitle: "ဝန်ထမ်း သို့မဟုတ် ဆိုင်ရှင် စီမံခန့်ခွဲမှုစနစ်သို့ ဝင်ပါ",
      username: "အသုံးပြုသူအမည်",
      usernamePlaceholder: "အသုံးပြုသူအမည် ထည့်ပါ",
      password: "စကားဝှက်",
      passwordPlaceholder: "စကားဝှက် ထည့်ပါ",
      signingIn: "ဝင်ရောက်နေသည်...",
      signInFailed: "ဝင်ရောက်၍မရပါ။ အမည်နှင့် စကားဝှက်ကို စစ်ဆေးပါ။",
      networkError: "အင်တာနက် ချိတ်ဆက်မှု မအောင်မြင်ပါ။ ထပ်မံကြိုးစားပါ။",
      demoTitle: "စမ်းသပ်အကောင့် (တစ်ချက်နှိပ်၍ ဝင်ရန်) -",
      demoStaff: "စမ်းသပ် ဝန်ထမ်း",
      demoOwner: "စမ်းသပ် ဆိုင်ရှင်",
    },
    gates: {
      tableUnavailableTitle: "စားပွဲ အသုံးပြု၍မရသေးပါ",
      tableUnavailableDesc:
        "ဤစားပွဲ QR ကို ယာယီပိတ်ထားပါသည်။ ဆိုင်ဝန်ထမ်းထံ အကူအညီတောင်းပါ။",
      onlineUnavailableTitle: "မှာယူမှုလင့်ခ် အသုံးပြု၍မရပါ",
      onlineExpiredDesc:
        "ဤအွန်လိုင်း QR ကုဒ်သည် သက်တမ်းကုန်သွားပါပြီ။ ဆိုင်ထံမှ QR အသစ်တောင်းခံပါ။",
      onlineUsedUpDesc:
        "ဤအွန်လိုင်း QR ကုဒ်သည် အသုံးပြုနိုင်သည့် အကြိမ်ရေ ပြည့်သွားပါပြီ။ QR အသစ်တောင်းခံပါ။",
      onlineInactiveDesc:
        "ဤအွန်လိုင်း QR ကုဒ်ကို ပိတ်ထားပါသည်။ ဆိုင်ထံမှ QR အသစ်တောင်းခံပါ။",
      scanQrTitle: "အွန်လိုင်းမှမှာရန် QR စကန်ဖတ်ပါ",
      scanQrDesc:
        "အွန်လိုင်းမှ မှာယူရန် ဆိုင်မှထုတ်ပေးထားသော တရားဝင် QR ကုဒ်ကို စကန်ဖတ်၍ ဝင်ရောက်ရန် လိုအပ်ပါသည်။",
    },
    customer: {
      menuTitle: "မီနူး",
      orderOnlineTitle: "အွန်လိုင်း မှာယူရန်",
      dineInSubtitle: "စားပွဲသို့ တိုက်ရိုက်မှာယူပါ",
      pickupSubtitle: "၁၅–၂၀ မိနစ်ခန့်အတွင်း လာယူနိုင်သည်",
      deliverySubtitle: "၃၀–၄၀ မိနစ်ခန့်အတွင်း ပို့ဆောင်ပေးမည်",
      myOrders: "ကျွန်ုပ်၏ အော်ဒါ",
      selfPickup: "ကိုယ်တိုင်လာယူမည်",
      deliveryFree: "ပို့ဆောင်ပေးမည် (အခမဲ့)",
      pickupShort: "လာယူရန်",
      deliveryShort: "ပို့ဆောင်ရန်",
      searchPlaceholder: "ဟင်းပွဲ သို့မဟုတ် အရသာ ရှာရန်...",
      allCategories: "အားလုံး",
      noDishesTitle: "ကိုက်ညီသော ဟင်းပွဲ မတွေ့ပါ",
      noDishesDesc: "ရှာဖွေမှုစကားလုံး သို့မဟုတ် အမျိုးအစား ပြောင်း၍ကြည့်ပါ။",
      soldOut: "ကုန်သွားပြီ",
      unavailable: "မရနိုင်သေးပါ",
      addBtn: "ထည့်မည်",
      viewOrder: "အော်ဒါကြည့်မည်",
      yourOrderTable: "စားပွဲ အော်ဒါ",
      yourPickupOrder: "ကိုယ်တိုင်လာယူ အော်ဒါ",
      yourDeliveryOrder: "ပို့ဆောင်ရန် အော်ဒါ",
      contactAndPickup: "ဆက်သွယ်ရန်နှင့် လာယူမည့်အချက်အလက်",
      contactAndDelivery: "ဆက်သွယ်ရန်နှင့် ပို့ဆောင်မည့်လိပ်စာ",
      fullName: "အမည်အပြည့်အစုံ *",
      fullNamePlaceholder: "ဥပမာ - ကျော်ကျော်",
      phoneNumber: "ဖုန်းနံပါတ် *",
      phonePlaceholder: "ဥပမာ - 09-1234-5678",
      pickupTimeLabel: "လာယူမည့်အချိန်",
      deliveryAddressLabel: "ပို့ဆောင်မည့်လိပ်စာ *",
      deliveryAddressPlaceholder: "လမ်း၊ တိုက်ခန်းနှင့် ပို့ဆောင်ရန် မှတ်ချက်...",
      kitchenNoteLabel: "မီးဖိုချောင်သို့ မှာကြားချက် (မထည့်လည်းရ)",
      kitchenNotePlaceholder: "မစားနိုင်သည့်အရာများ သို့မဟုတ် အထူးမှာကြားချက်...",
      specialNotePlaceholder: "အထူးမှတ်ချက် (ဥပမာ - ကြက်သွန်မထည့်)...",
      deliveryFee: "ပို့ဆောင်ခ",
      totalPayPickup: "စုစုပေါင်း (လာယူချိန် ငွေရှင်း)",
      totalPayDelivery: "စုစုပေါင်း (ပို့ဆောင်ချိန် ငွေရှင်း)",
      totalPayCounter: "စုစုပေါင်း (ကောင်တာ ငွေရှင်း)",
      placeOrder: "အော်ဒါတင်မည်",
      sendingToKitchen: "မီးဖိုချောင်သို့ ပို့နေသည်...",
      errorSummaryTitle: "အော်ဒါမတင်မီ အောက်ပါအချက်များကို စစ်ဆေးပါ -",
      errNameRequired: "ကျေးဇူးပြု၍ သင့်အမည်ကို ထည့်ပါ",
      errPhoneRequired: "ကျေးဇူးပြု၍ ဖုန်းနံပါတ် ထည့်ပါ",
      errPhoneInvalid: "မှန်ကန်သော ဖုန်းနံပါတ် (အနည်းဆုံး ၆ လုံး) ထည့်ပါ",
      errAddressRequired: "ကျေးဇူးပြု၍ ပို့ဆောင်မည့်လိပ်စာ ထည့်ပါ",
      errNetworkPlaceOrder: "ကွန်ရက်ချို့ယွင်း၍ အော်ဒါတင်မရပါ။ ထပ်မံကြိုးစားပါ။",
      myOnlineOrders: "ကျွန်ုပ်၏ အွန်လိုင်းအော်ဒါများ",
      tableOrders: "စားပွဲ အော်ဒါများ",
      liveStatusNote: "မီးဖိုချောင် အခြေအနေကို အလိုအလျောက် ပြသပေးနေသည်",
      orderSentBannerPrefix: "အော်ဒါ",
      orderSentBannerSuffix: "ကို မီးဖိုချောင်သို့ ပို့ပြီးပါပြီ!",
      noOnlineOrders: "ဤစက်မှ အွန်လိုင်းအော်ဒါ မတင်ရသေးပါ။",
      noTableOrders: "ဤစားပွဲအတွက် အော်ဒါ မရှိသေးပါ။",
      pickupWindow: "လာယူမည့်အချိန်",
      totalInclTax: "စုစုပေါင်း (အခွန်ပါ)",
      pickupAsap: "အမြန်ဆုံး (၁၅–၂၀ မိနစ်)",
      pickup30m: "မိနစ် ၃၀ အတွင်း",
      pickup45m: "မိနစ် ၄၅ အတွင်း",
      pickup1h: "၁ နာရီအတွင်း",
    },
    staff: {
      title: "ဝန်ထမ်း စီမံခန့်ခွဲမှု",
      signedInAs: "ဝင်ထားသူ -",
      ownerShort: "ဆိုင်ရှင်",
      ownerConsole: "ဆိုင်ရှင်စာမျက်နှာ",
      liveOrders: "တိုက်ရိုက် အော်ဒါများ",
      newBadge: "အသစ်",
      receiptsTab: "ငွေရှင်းပြေစာများ",
      allChannels: "အားလုံး",
      dineInChannel: "ဆိုင်တွင်း",
      pickupChannel: "လာယူရန်",
      deliveryChannel: "ပို့ဆောင်ရန်",
      searchOrdersPlaceholder: "အမည်၊ ဖုန်း၊ အော်ဒါနံပါတ် ရှာရန်...",
      statusAllActive: "လုပ်ဆောင်ဆဲ",
      statusPending: "စောင့်ဆိုင်းဆဲ",
      statusAccepted: "လက်ခံပြီး",
      statusPreparing: "ချက်ပြုတ်နေသည်",
      statusReadyServed: "အသင့် / ချပြီး",
      statusPaid: "ငွေရှင်းပြီး",
      statusAllOrders: "အော်ဒါအားလုံး",
      noOrdersTitle: "ဤစာရင်းတွင် အော်ဒါမရှိပါ",
      noOrdersDesc: "စားပွဲ QR နှင့် အွန်လိုင်းအော်ဒါအသစ်များ ဤနေရာတွင် အလိုအလျောက်ပေါ်လာပါမည်။",
      onlineGuest: "အွန်လိုင်းဧည့်သည်",
      pickupAt: "လာယူချိန်",
      deliverTo: "ပို့မည့်လိပ်စာ",
      kitchenNote: "မီးဖိုချောင် မှတ်ချက်",
      acceptOrder: "အော်ဒါလက်ခံမည်",
      startPreparing: "စတင်ချက်ပြုတ်မည်",
      markReady: "လာယူရန်အသင့်",
      outForDelivery: "ပို့ဆောင်နေပြီ",
      markServed: "စားပွဲတင်ပြီး",
      checkoutAndReceipt: "ငွေရှင်းပြီး ပြေစာထုတ်မည်",
      viewReceipt: "ပြေစာကြည့်မည်",
      searchReceiptsPlaceholder: "ပြေစာနံပါတ်၊ ဧည့်သည် သို့မဟုတ် စားပွဲ ရှာရန်...",
      noReceiptsYet: "ငွေရှင်းပြေစာ မထုတ်ရသေးပါ။",
      byCashier: "ထုတ်ပေးသူ -",
      viewPrintReceipt: "ပြေစာကြည့်ရန်နှင့် ထုတ်ရန်",
      colReceiptNo: "ပြေစာနံပါတ်",
      colTableChannel: "စားပွဲ / အမျိုးအစား",
      colMethod: "ပေးချေမှု",
      colIssuedBy: "ထုတ်ပေးသူ",
      colTime: "အချိန်",
      colTotal: "စုစုပေါင်း",
      colAction: "လုပ်ဆောင်ချက်",
      receiptBtn: "ပြေစာ",
      checkoutTitle: "ငွေရှင်းမည်",
      consolidatingPrefix: "မရှင်းရသေးသော အော်ဒါ",
      consolidatingSuffix: "ခု ပေါင်းရှင်းမည်",
      amountDue: "ပေးချေရမည့်ပမာဏ",
      paymentMethod: "ငွေပေးချေမှုပုံစံ",
      payCash: "ငွေသား",
      payCard: "ကတ်",
      payQr: "QR ပေးချေမှု",
      confirmCheckout: "ငွေပေးချေမှု အတည်ပြုပြီး ပြေစာထုတ်မည်",
      issuingReceipt: "ပြေစာထုတ်နေသည်...",
      receiptPreview: "ဧည့်သည် ပြေစာ နမူနာ",
      receiptHeader: "စားသောက်ဆိုင် ပြေစာ",
      receiptNo: "ပြေစာနံပါတ် -",
      receiptTable: "စားပွဲ -",
      receiptChannel: "အမျိုးအစား -",
      receiptQrSource: "QR အရင်းအမြစ် -",
      receiptCustomer: "ဧည့်သည် -",
      receiptPhone: "ဖုန်း -",
      receiptPickup: "လာယူချိန် -",
      receiptAddress: "လိပ်စာ -",
      receiptDate: "နေ့စွဲ -",
      receiptCashier: "ငွေကိုင် -",
      receiptTotalUpper: "စုစုပေါင်း",
      receiptPaidVia: "ပေးချေမှု -",
      receiptThanks: "ကျွန်ုပ်တို့ဆိုင်သို့ လာရောက်သုံးဆောင်မှုအတွက် ကျေးဇူးတင်ပါသည်!",
      printReceipt: "ပြေစာ ပရင့်ထုတ်မည်",
    },
    owner: {
      title: "ဆိုင်ရှင် စီမံခန့်ခွဲမှု",
      signedInAs: "ဝင်ထားသူ -",
      staffShort: "ဝန်ထမ်း",
      staffWorkbench: "ဝန်ထမ်းစာမျက်နှာ",
      menuManagementTab: "မီနူး စီမံခန့်ခွဲမှု",
      tablesQrTab: "စားပွဲနှင့် QR ကုဒ်များ",
      kpiRevenue: "ရရှိပြီး စုစုပေါင်းဝင်ငွေ",
      kpiOpenOrders: "လက်ရှိအော်ဒါများ",
      kpiMenuDishes: "ဟင်းပွဲအရေအတွက်",
      kpiActiveTables: "ဖွင့်ထားသောစားပွဲ",
      categories: "အမျိုးအစားများ",
      allCategories: "အားလုံး",
      newCategory: "အမျိုးအစားအသစ်",
      categoryPlaceholder: "ဥပမာ - အထူးဟင်းလျာ",
      menuItemsTitle: "ဟင်းပွဲစာရင်း",
      addDish: "ဟင်းပွဲထည့်မည်",
      noDishesInCategory: "ဤအမျိုးအစားတွင် ဟင်းပွဲမရှိသေးပါ။",
      inStock: "ရရှိနိုင်သည်",
      soldOut: "ကုန်သွားပြီ",
      tempOnlineQrTitle: "အချိန်ကန့်သတ် အွန်လိုင်း QR ကုဒ်များ",
      tempOnlineQrDesc:
        "အွန်လိုင်း လာယူရန်နှင့် ပို့ဆောင်ရန်အတွက် အချိန်/အကြိမ် ကန့်သတ် QR ကုဒ်များ ထုတ်ပေးပါ",
      issueOnlineQr: "အွန်လိုင်း QR ထုတ်မည်",
      noOnlineQrs:
        "ယာယီ အွန်လိုင်း QR မထုတ်ရသေးပါ။ ထုတ်ပေးရန် \"အွန်လိုင်း QR ထုတ်မည်\" ကို နှိပ်ပါ။",
      uses: "သုံးပြီး",
      unlimited: "အကန့်အသတ်မရှိ",
      exp: "ကုန်ဆုံး",
      tablesQrTitle: "စားပွဲများနှင့် အမြဲတမ်း QR ကုဒ်များ",
      tablesQrDesc: "စားပွဲတစ်ခုစီ၏ အမြဲတမ်း QR လင့်ခ်ကို ဖွင့်ကြည့်ရန် သို့မဟုတ် ဒေါင်းလုဒ်ဆွဲရန်",
      addTable: "စားပွဲထည့်မည်",
      seats: "နေရာ",
      activeOrdersCount: "ခု ဆောင်ရွက်ဆဲ",
      editDishModalTitle: "ဟင်းပွဲ ပြင်ဆင်မည်",
      addDishModalTitle: "ဟင်းပွဲအသစ် ထည့်မည်",
      dishNameLabel: "ဟင်းပွဲအမည်",
      dishNamePlaceholder: "ဥပမာ - မှိုခရင်မ်ခေါက်ဆွဲ",
      categoryLabel: "အမျိုးအစား",
      priceLabel: "စျေးနှုန်း (USD)",
      tagsLabel: "တဂ်များ (ကော်မာခြား၍ ရေးပါ)",
      tagsPlaceholder: "Popular, Spicy, Vegan",
      imageUrlLabel: "ပုံလင့်ခ် (မထည့်လည်းရ)",
      imageUrlPlaceholder: "https://...",
      descriptionLabel: "ဟင်းပွဲအကြောင်း",
      descriptionPlaceholder: "အကျဉ်းချုပ် ဖော်ပြချက်...",
      availableForOrdering: "မှာယူနိုင်သည် (ပိတ်ထားပါက ကုန်သွားပြီဟု ပြမည်)",
      saveChanges: "ပြင်ဆင်မှု သိမ်းမည်",
      createDish: "ဟင်းပွဲ ဖန်တီးမည်",
      addTableModalTitle: "စားပွဲအသစ် ထည့်မည်",
      tableCodeLabel: "စားပွဲကုဒ်",
      tableCodePlaceholder: "ဥပမာ - T7",
      tableNameLabel: "ပြသမည့်အမည်",
      tableNamePlaceholder: "ဥပမာ - စားပွဲ ၇",
      seatsLabel: "ထိုင်ခုံအရေအတွက်",
      createTableQr: "စားပွဲနှင့် QR ကုဒ် ဖန်တီးမည်",
      issueQrModalTitle: "အွန်လိုင်း QR ထုတ်မည်",
      qrLabelInput: "QR ပေါ်တွင် ရိုက်နှိပ်မည့်အမည် *",
      qrLabelPlaceholder: "ဥပမာ - ဧည့်သည်အော်ဒါ၊ VIP ပါဆယ်",
      expiresAfter: "သက်တမ်းကြာချိန်",
      usageLimit: "အသုံးပြုနိုင်သည့် အကြိမ်",
      singleUse: "တစ်ကြိမ်သာ (၁ ခါ)",
      fiveOrders: "၅ ကြိမ်",
      twentyOrders: "၂၀ ကြိမ်",
      unlimitedWithinExpiry: "သက်တမ်းအတွင်း အကန့်အသတ်မရှိ",
      mins30: "မိနစ် ၃၀",
      hours2: "၂ နာရီ",
      hours12: "၁၂ နာရီ",
      hours24: "၂၄ နာရီ",
      days7: "၇ ရက်",
      qrNoteLabel: "QR အောက်မှ မှတ်ချက် (မထည့်လည်းရ)",
      qrNotePlaceholder: "ဥပမာ - လာယူရန်နှင့် အခမဲ့ပို့ဆောင်ရန် စကန်ဖတ်ပါ",
      createLabeledQr: "အွန်လိုင်း QR ကုဒ် ဖန်တီးမည်",
      langTabHint: "ဘာသာစကားအလိုက် ထည့်သွင်းနိုင်သည် (မထည့်ထားပါက မူရင်းအမည်ကို ပြပေးမည်)။",
      primaryNameRequired: "အနည်းဆုံး ဘာသာစကားတစ်ခုတွင် အမည်ထည့်သွင်းပါ။",
      editCategoryModalTitle: "အမျိုးအစား ပြင်မည်",
      addCategoryModalTitle: "အမျိုးအစားအသစ်",
      categoryNameLabel: "အမျိုးအစားအမည်",
      saveCategory: "အမျိုးအစား သိမ်းမည်",
      createCategory: "အမျိုးအစား ဖန်တီးမည်",
      filledCount: "ဘာသာ ဖြည့်ပြီး",
    },
    channels: {
      DINE_IN: "ဆိုင်တွင်း",
      PICKUP: "လာယူရန်",
      DELIVERY: "ပို့ဆောင်ရန်",
    },
    statuses: {
      PENDING: "စောင့်ဆိုင်းနေသည်",
      ACCEPTED: "လက်ခံပြီး",
      PREPARING: "ပြင်ဆင်နေသည်",
      SERVED_DINE_IN: "စားပွဲတင်ပြီး",
      SERVED_PICKUP: "လာယူရန် အသင့်",
      SERVED_DELIVERY: "ပို့ဆောင်နေသည်",
      PAID: "ငွေရှင်းပြီး",
      CANCELLED: "ပယ်ဖျက်ပြီး",
    },
  },
} as const;

export type TranslationBundle = (typeof TRANSLATIONS)["en"];

const CATEGORY_MAP: Record<string, { zh: string; my: string }> = {
  starters: { zh: "开胃前菜", my: "အမြည်းဟင်းလျာများ" },
  mains: { zh: "主菜主食", my: "အဓိကဟင်းပွဲများ" },
  drinks: { zh: "饮品茶水", my: "သောက်စရာများ" },
  desserts: { zh: "甜点", my: "အချိုပွဲများ" },
};

const TAG_MAP: Record<string, { zh: string; my: string }> = {
  popular: { zh: "热卖推荐", my: "လူကြိုက်များ" },
  spicy: { zh: "香辣", my: "အစပ်" },
  vegetarian: { zh: "蛋奶素", my: "သက်သတ်လွတ်" },
  vegan: { zh: "纯素", my: "Vegan (သက်သတ်လွတ်စစ်)" },
  "gluten-free": { zh: "无麸质", my: "Gluten မပါ" },
  "chef's pick": { zh: "主厨推荐", my: "စားဖိုမှူး အထူး" },
  refreshing: { zh: "清爽解腻", my: "လန်းဆန်းစေသော" },
};

export type TextTranslations = Partial<Record<Lang, string>>;

export type DishTranslationEntry = {
  name?: string;
  description?: string;
};

export type DishTranslations = Partial<Record<Lang, DishTranslationEntry>>;

export function sanitizeTextTranslations(raw: unknown): TextTranslations {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const record = raw as Record<string, unknown>;
  const out: TextTranslations = {};
  for (const code of SUPPORTED_LANGS) {
    const val = record[code];
    if (typeof val === "string") {
      const trimmed = val.trim();
      if (trimmed) out[code] = trimmed;
    }
  }
  return out;
}

export function sanitizeDishTranslations(raw: unknown): DishTranslations {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const record = raw as Record<string, unknown>;
  const out: DishTranslations = {};
  for (const code of SUPPORTED_LANGS) {
    const entry = record[code];
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const e = entry as Record<string, unknown>;
      const name = typeof e.name === "string" ? e.name.trim() : "";
      const description =
        typeof e.description === "string" ? e.description.trim() : "";
      if (name || description) {
        out[code] = {
          ...(name ? { name } : {}),
          ...(description ? { description } : {}),
        };
      }
    }
  }
  return out;
}

export function pickPrimaryText(
  explicitPrimary: string | undefined | null,
  translations: TextTranslations
): string {
  const explicit = typeof explicitPrimary === "string" ? explicitPrimary.trim() : "";
  if (explicit) return explicit;
  return (
    translations.en?.trim() ||
    translations.zh?.trim() ||
    translations.my?.trim() ||
    ""
  );
}

export function pickPrimaryDishFields(
  explicitName: string | undefined | null,
  explicitDesc: string | undefined | null,
  translations: DishTranslations
): { name: string; description: string } {
  const name =
    (typeof explicitName === "string" ? explicitName.trim() : "") ||
    translations.en?.name?.trim() ||
    translations.zh?.name?.trim() ||
    translations.my?.name?.trim() ||
    "";
  const description =
    (typeof explicitDesc === "string" ? explicitDesc.trim() : "") ||
    translations.en?.description?.trim() ||
    translations.zh?.description?.trim() ||
    translations.my?.description?.trim() ||
    "";
  return { name, description };
}

export const SEEDED_DISH_MAP: Record<
  string,
  { zhName: string; zhDesc: string; myName: string; myDesc: string }
> = {
  "Crispy Truffle Fries": {
    zhName: "黑松露脆薯条",
    zhDesc: "现炸育空土豆条，拌入白松露油、陈年帕玛森芝士与新鲜迷迭香。",
    myName: "ထရပ်ဖယ် ကြွပ်ရွအာလူးချောင်းကြော်",
    myDesc: "လတ်ဆတ်သော အာလူးချောင်းကြော်ကို ထရပ်ဖယ်ဆီ၊ ပါမီဆန်ချိစ်နှင့် ရို့စ်မေရီတို့ဖြင့် နယ်ထားသည်။",
  },
  "Charred Edamame": {
    zhName: "炭烤香辣毛豆",
    zhDesc: "焦香毛豆佐烟熏海盐、香脆辣椒油与熟白芝麻。",
    myName: "မီးကင် ပဲပိစပ်စပ်",
    myDesc: "မီးကင်ထားသော ပဲပိစပ်ကို ပင်လယ်ဆား၊ ငရုတ်ဆီကြော်နှင့် နှမ်းလှော်တို့ဖြင့် သုပ်ထားသည်။",
  },
  "Crispy Calamari": {
    zhName: "酥炸鱿鱼圈",
    zhDesc: "轻裹脆浆酥炸的鲜鱿鱼圈，搭配烤柠檬与蒜香蛋黄酱。",
    myName: "ကင်းမွန်ကြွပ်ကြော်",
    myDesc: "ကြွပ်ရွအောင်ကြော်ထားသော ကင်းမွန်ကွင်းများကို သံပရာသီးကင်နှင့် ကြက်သွန်ဖြူဆော့စ်ဖြင့် တွဲဖက်ထားသည်။",
  },
  "Wagyu Smash Burger": {
    zhName: "双层和牛汉堡",
    zhDesc: "双层香煎和牛饼配陈年切达芝士、焦糖洋葱与自制酸黄瓜，夹入布里欧修面包。",
    myName: "ဝါဂျူအမဲသား ဘာဂါ",
    myDesc: "နှစ်ထပ်ကင်ထားသော ဝါဂျူအမဲသားပြား၊ ချိစ်၊ ကြက်သွန်နီကြော်နှင့် ချဉ်ဖတ်တို့ကို ပေါင်မုန့်ပျော့ဖြင့် ညှပ်ထားသည်။",
  },
  "Miso Glazed Salmon": {
    zhName: "味噌烤三文鱼",
    zhDesc: "香煎大西洋三文鱼淋甜白味噌酱，搭配青江菜与茉莉香米饭。",
    myName: "မီဆိုဆော့စ် ဆယ်လ်မွန်ငါးကင်",
    myDesc: "ဆယ်လ်မွန်ငါးကို မီဆိုအချိုဆော့စ်သုတ်ကင်ပြီး မုန်ညင်းစိမ်းနှင့် စံပယ်ဆန်ထမင်းတို့ဖြင့် တည်ခင်းသည်။",
  },
  "Wild Mushroom Risotto": {
    zhName: "野菌奶油烩饭",
    zhDesc: "意大利 Arborio 米慢煮融入香菇、平菇、百里香与佩科里诺奶酪。",
    myName: "မှိုစုံ ခရင်မ်ထမင်း",
    myDesc: "အီတလီဆန်ကို မှိုမျိုးစုံ၊ သိုင်းမ်နှင့် ချိစ်တို့ဖြင့် စေးပျစ်နူးညံ့အောင် ချက်ထားသည်။",
  },
  "Spicy Dan Dan Noodles": {
    zhName: "香辣担担面",
    zhDesc: "手工拉面配芝麻红油辣汤，撒上酥脆红葱头与青葱花。",
    myName: "တန်တန် ခေါက်ဆွဲစပ်",
    myDesc: "လက်ဆွဲခေါက်ဆွဲကို နှမ်းငရုတ်ဆီဟင်းရည်၊ ကြက်သွန်နီကြော်ကြွပ်နှင့် ကြက်သွန်မြိတ်တို့ဖြင့် ပြင်ဆင်ထားသည်။",
  },
  "Yuzu Sparkling Spritz": {
    zhName: "柚子气泡特饮",
    zhDesc: "鲜榨日本柚子汁浇在碎冰上，融合苏打矿泉水与新鲜薄荷。",
    myName: "ယူဇု ဆိုဒါဖျော်ရည်",
    myDesc: "ဂျပန်ယူဇုရှောက်သီးရည်ကို ရေခဲမှုန့်၊ ဆိုဒါရေနှင့် ပူဒီနာရွက်တို့ဖြင့် ဖျော်စပ်ထားသည်။",
  },
  "Iced Matcha Oat Latte": {
    zhName: "冰抹茶燕麦拿铁",
    zhDesc: "宇治礼仪级抹茶现刷，融合丝滑燕麦奶与微甜蔗糖浆。",
    myName: "ရေခဲမတ်ချာ အုတ်နို့လာတေး",
    myDesc: "အရည်အသွေးမြင့် မတ်ချာလက်ဖက်စိမ်းကို အုတ်နို့ခရင်မ်နှင့် သကြားရည်အနည်းငယ်ဖြင့် ဖျော်ထားသည်။",
  },
  "Cold Brew Tonic": {
    zhName: "冷萃汤力咖啡",
    zhDesc: "慢萃单一产地意式浓缩叠加草本汤力水与新鲜橙皮。",
    myName: "အအေးခံ ကော်ဖီတိုနစ်",
    myDesc: "အထူးကော်ဖီစစ်စစ်ကို တိုနစ်ရေနှင့် လိမ္မော်ခွံအနံ့တို့ဖြင့် အလွှာလိုက် ဖျော်စပ်ထားသည်။",
  },
  "Burnt Basque Cheesecake": {
    zhName: "巴斯克焦香芝士蛋糕",
    zhDesc: "焦糖微苦外皮包裹丝滑香草芝士流心，搭配莓果酱。",
    myName: "ဘတ်စ်ခ် ချိစ်ကိတ်မီးကင်",
    myDesc: "အပြင်သားမီးကင်ထားပြီး အတွင်းသားနူးညံ့သော ဗနီလာချိစ်ကိတ်ကို ဘယ်ရီသီးဆော့စ်ဖြင့် တွဲဖက်ထားသည်။",
  },
  "Matcha Tiramisu": {
    zhName: "抹茶提拉米苏",
    zhDesc: "浓缩咖啡浸润手指饼干，层叠马斯卡彭奶油并撒上宇治抹茶粉。",
    myName: "မတ်ချာ တီရာမီဆု",
    myDesc: "ကော်ဖီစိမ်ထားသော ဘီစကစ်ပေါ်တွင် မတ်စကာပိုနီခရင်မ်နှင့် မတ်ချာမှုန့်တို့ကို အထပ်လိုက် ဖြူးထားသည်။",
  },
};

export function getSeededCategoryTranslations(name: string): TextTranslations {
  const trimmed = name.trim();
  const hit = CATEGORY_MAP[trimmed.toLowerCase()];
  if (!hit) return trimmed ? { en: trimmed } : {};
  return { en: trimmed, zh: hit.zh, my: hit.my };
}

export function getSeededDishTranslations(
  name: string,
  description = ""
): DishTranslations {
  const trimmed = name.trim();
  const hit = SEEDED_DISH_MAP[trimmed];
  if (!hit) {
    return trimmed || description
      ? { en: { ...(trimmed ? { name: trimmed } : {}), ...(description ? { description } : {}) } }
      : {};
  }
  return {
    en: { name: trimmed, ...(description ? { description } : {}) },
    zh: { name: hit.zhName, description: hit.zhDesc },
    my: { name: hit.myName, description: hit.myDesc },
  };
}

export function getSeededTableTranslations(name: string): TextTranslations {
  const trimmed = name.trim();
  if (!trimmed) return {};
  const zh = translateTablePattern(trimmed, "zh");
  const my = translateTablePattern(trimmed, "my");
  return {
    en: trimmed,
    ...(zh !== trimmed ? { zh } : {}),
    ...(my !== trimmed ? { my } : {}),
  };
}

export function translateCategoryName(
  name: string,
  lang: Lang,
  nameTranslations?: unknown
): string {
  const trans = sanitizeTextTranslations(nameTranslations);
  if (trans[lang]) return trans[lang]!;
  if (lang !== "en") {
    const lookupKey = (trans.en || name).trim().toLowerCase();
    const hit = CATEGORY_MAP[lookupKey];
    if (hit) return hit[lang];
  }
  return name || trans.en || trans.zh || trans.my || "";
}

export function translateTag(tag: string, lang: Lang): string {
  if (lang === "en") return tag;
  const hit = TAG_MAP[tag.trim().toLowerCase()];
  return hit ? hit[lang] : tag;
}

export function translateDish(
  name: string,
  description: string,
  lang: Lang,
  translations?: unknown
): { name: string; description: string } {
  const trans = sanitizeDishTranslations(translations);
  const direct = trans[lang];
  const fallbackKey = (trans.en?.name || name).trim();
  const seeded = SEEDED_DISH_MAP[fallbackKey];

  let resolvedName = direct?.name || "";
  if (!resolvedName && lang !== "en" && seeded) {
    resolvedName = lang === "zh" ? seeded.zhName : seeded.myName;
  }
  if (!resolvedName) {
    resolvedName =
      name ||
      trans.en?.name ||
      trans.zh?.name ||
      trans.my?.name ||
      "";
  }

  let resolvedDesc = direct?.description || "";
  if (!resolvedDesc && lang !== "en" && seeded) {
    resolvedDesc = lang === "zh" ? seeded.zhDesc : seeded.myDesc;
  }
  if (!resolvedDesc) {
    resolvedDesc =
      description ||
      trans.en?.description ||
      trans.zh?.description ||
      trans.my?.description ||
      "";
  }

  return { name: resolvedName, description: resolvedDesc };
}

export function buildOrderItemTranslationsSnapshot(
  name: string,
  translations?: unknown
): TextTranslations {
  const snapshot: TextTranslations = {};
  for (const code of SUPPORTED_LANGS) {
    const resolved = translateDish(name, "", code, translations).name.trim();
    if (resolved) snapshot[code] = resolved;
  }
  return snapshot;
}

export function translateOrderItemName(
  nameSnapshot: string,
  lang: Lang,
  nameTranslationsSnapshot?: unknown
): string {
  const trans = sanitizeTextTranslations(nameTranslationsSnapshot);
  if (trans[lang]) return trans[lang]!;
  return translateDish(nameSnapshot, "", lang, undefined).name;
}

export function translateOnlineQrText(
  label: string,
  note: string,
  lang: Lang,
  labelTranslations?: unknown,
  noteTranslations?: unknown
): { label: string; note: string } {
  const lt = sanitizeTextTranslations(labelTranslations);
  const nt = sanitizeTextTranslations(noteTranslations);
  return {
    label: lt[lang] || label || lt.en || lt.zh || lt.my || "",
    note: nt[lang] || note || nt.en || nt.zh || nt.my || "",
  };
}

export function translateChannel(orderType: string, lang: Lang): string {
  const bundle = TRANSLATIONS[lang].channels;
  if (orderType === "PICKUP") return bundle.PICKUP;
  if (orderType === "DELIVERY") return bundle.DELIVERY;
  return bundle.DINE_IN;
}

export function translateOrderStatus(
  status: string,
  orderType: string,
  lang: Lang
): string {
  const s = TRANSLATIONS[lang].statuses;
  if (status === "SERVED") {
    if (orderType === "PICKUP") return s.SERVED_PICKUP;
    if (orderType === "DELIVERY") return s.SERVED_DELIVERY;
    return s.SERVED_DINE_IN;
  }
  const map: Record<string, string> = {
    PENDING: s.PENDING,
    ACCEPTED: s.ACCEPTED,
    PREPARING: s.PREPARING,
    PAID: s.PAID,
    CANCELLED: s.CANCELLED,
  };
  return map[status] ?? status;
}

export function translatePaymentMethod(method: string, lang: Lang): string {
  const st = TRANSLATIONS[lang].staff;
  if (method === "CARD") return st.payCard;
  if (method === "QR_PAY") return st.payQr;
  if (method === "CASH") return st.payCash;
  return method;
}

export function translatePickupWindow(value: string, lang: Lang): string {
  const c = TRANSLATIONS[lang].customer;
  if (value === "ASAP (15-20 mins)" || value === "ASAP") return c.pickupAsap;
  if (value === "In 30 mins") return c.pickup30m;
  if (value === "In 45 mins") return c.pickup45m;
  if (value === "In 1 hour") return c.pickup1h;
  return value;
}

function translateTablePattern(name: string, lang: Lang): string {
  if (lang === "en") return name;
  const tableMatch = name.match(/^Table\s+(\d+)$/i);
  if (tableMatch) {
    return lang === "zh" ? `${tableMatch[1]}号桌` : `စားပွဲ ${tableMatch[1]}`;
  }
  const patioMatch = name.match(/^Patio\s+(\d+)$/i);
  if (patioMatch) {
    return lang === "zh" ? `露台 ${patioMatch[1]}号` : `အပြင်ဘက် စားပွဲ ${patioMatch[1]}`;
  }
  const counterMatch = name.match(/^Counter\s+(\d+)$/i);
  if (counterMatch) {
    return lang === "zh" ? `吧台 ${counterMatch[1]}号` : `ကောင်တာ ${counterMatch[1]}`;
  }
  return name;
}

export function translateTableName(
  name: string,
  lang: Lang,
  nameTranslations?: unknown
): string {
  const trans = sanitizeTextTranslations(nameTranslations);
  if (trans[lang]) return trans[lang]!;
  if (lang === "en") return name || trans.zh || trans.my || "";
  return translateTablePattern(trans.en || name, lang) || name;
}

const API_FALLBACK_ERRORS: Record<
  "placeOrder" | "createTable" | "createOnlineQr",
  Record<Lang, string>
> = {
  placeOrder: {
    en: "Could not place order",
    zh: "下单失败，请稍后重试",
    my: "အော်ဒါတင်၍မရပါ၊ ထပ်မံကြိုးစားကြည့်ပါ",
  },
  createTable: {
    en: "Could not create table",
    zh: "创建桌号失败，请检查输入信息",
    my: "စားပွဲအသစ် ဖန်တီး၍မရပါ",
  },
  createOnlineQr: {
    en: "Failed to create online QR code",
    zh: "生成点餐二维码失败，请稍后重试",
    my: "အွန်လိုင်း QR ကုဒ် ဖန်တီး၍မရပါ",
  },
};

export function translateApiError(
  message: string | undefined | null,
  fallbackKey: "placeOrder" | "createTable" | "createOnlineQr",
  lang: Lang
): string {
  if (!message) return API_FALLBACK_ERRORS[fallbackKey][lang];
  if (lang === "en") return message;

  const trimmed = message.trim();
  const soldOutMatch = trimmed.match(/^"(.+)" is currently sold out$/i);
  if (soldOutMatch) {
    const dishName = translateDish(soldOutMatch[1], "", lang).name;
    return lang === "zh"
      ? `“${dishName}”目前已售罄，请调整购物车后再下单。`
      : `“${dishName}” လက်ရှိကုန်သွားပါပြီ။`;
  }

  const dupTableMatch = trimmed.match(/^Table code "(.+)" already exists$/i);
  if (dupTableMatch) {
    return lang === "zh"
      ? `桌号 "${dupTableMatch[1]}" 已存在，请换一个桌号。`
      : `စားပွဲကုဒ် "${dupTableMatch[1]}" ရှိပြီးသားဖြစ်နေပါသည်။`;
  }

  const dupOnlineMatch = trimmed.match(/^Online QR code "(.+)" already exists$/i);
  if (dupOnlineMatch) {
    return lang === "zh"
      ? `点餐码编号 "${dupOnlineMatch[1]}" 已存在。`
      : `အွန်လိုင်း QR ကုဒ် "${dupOnlineMatch[1]}" ရှိပြီးသားဖြစ်နေပါသည်။`;
  }

  const exactMap: Record<string, Record<"zh" | "my", string>> = {
    "Order must contain at least one item": {
      zh: "请至少选择一道菜品再下单。",
      my: "အနည်းဆုံး ဟင်းပွဲတစ်ပွဲ ရွေးချယ်ပြီးမှ အော်ဒါတင်ပါ။",
    },
    "One or more selected menu items no longer exist": {
      zh: "所选菜品中部分已下架，请刷新页面后重试。",
      my: "ရွေးချယ်ထားသော ဟင်းပွဲအချို့ မရှိတော့ပါ။ စာမျက်နှာကို ပြန်ဖွင့်ကြည့်ပါ။",
    },
    "Valid table QR is required for dine-in orders": {
      zh: "需要扫描有效的餐桌二维码才能堂食下单。",
      my: "ဆိုင်တွင်းမှာယူရန် စားပွဲ QR ကုဒ် အတည်ပြုရန် လိုအပ်ပါသည်။",
    },
    "This table is unavailable or inactive": {
      zh: "该餐桌暂未开放或二维码已停用，请联系店员。",
      my: "ဤစားပွဲကို လက်ရှိပိတ်ထားပါသည်၊ ဝန်ထမ်းကို မေးမြန်းပါ။",
    },
    "A valid online ordering QR code is required": {
      zh: "需要有效的点餐二维码才能在线下单。",
      my: "အွန်လိုင်းမှမှာယူရန် အသုံးပြုနိုင်သော QR ကုဒ် လိုအပ်ပါသည်။",
    },
    "Your name is required for online orders": {
      zh: "在线下单请填写您的姓名。",
      my: "အွန်လိုင်းအော်ဒါအတွက် အမည်ထည့်သွင်းရန် လိုအပ်ပါသည်။",
    },
    "A valid phone number is required": {
      zh: "请填写有效的联系电话。",
      my: "ဖုန်းနံပါတ် အမှန် ထည့်သွင်းပေးပါ။",
    },
    "Delivery address is required for delivery orders": {
      zh: "外卖配送需要填写送餐地址。",
      my: "ပို့ဆောင်ရန်အတွက် လိပ်စာထည့်သွင်းရန် လိုအပ်ပါသည်။",
    },
    "This online ordering QR code is no longer active.": {
      zh: "该在线点餐二维码已停用，请联系餐厅获取新二维码。",
      my: "ဤအွန်လိုင်း QR ကုဒ်ကို ပိတ်ထားပါပြီ။ ဆိုင်ထံမှ QR အသစ်တောင်းခံပါ။",
    },
    "This online ordering QR code has expired.": {
      zh: "该在线点餐二维码已过期，请联系餐厅获取新二维码。",
      my: "ဤအွန်လိုင်း QR ကုဒ် သက်တမ်းကုန်သွားပါပြီ။ ဆိုင်ထံမှ QR အသစ်တောင်းခံပါ။",
    },
    "This online ordering QR code has reached its usage limit.": {
      zh: "该在线点餐二维码使用次数已满，请联系餐厅获取新二维码。",
      my: "ဤအွန်လိုင်း QR ကုဒ် အသုံးပြုခွင့် ပြည့်သွားပါပြီ။ ဆိုင်ထံမှ QR အသစ်တောင်းခံပါ။",
    },
    "Table code and name are required": {
      zh: "请填写桌号和展示名称。",
      my: "စားပွဲကုဒ်နှင့် အမည် ထည့်သွင်းရန် လိုအပ်ပါသည်။",
    },
    "Label is required (e.g., Takeout Counter, VIP Order)": {
      zh: "请填写二维码标题（例如：顾客点餐、VIP 自取）。",
      my: "QR ကုဒ်ပေါ်တွင် ရိုက်နှိပ်မည့်အမည် ထည့်သွင်းပေးပါ။",
    },
    "Failed to place order": API_FALLBACK_ERRORS.placeOrder,
    "Failed to create table": API_FALLBACK_ERRORS.createTable,
    "Failed to create online QR code": API_FALLBACK_ERRORS.createOnlineQr,
  };

  const hit = exactMap[trimmed];
  return hit ? hit[lang] : API_FALLBACK_ERRORS[fallbackKey][lang];
}
