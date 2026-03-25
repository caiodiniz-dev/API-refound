const API_URL = "http://localhost:3333"

const authScreen = document.getElementById("auth-screen")
const appScreen = document.getElementById("app-screen")
const userArea = document.getElementById("user-area")
const userNameEl = document.getElementById("user-name")
const userAvatar = document.getElementById("user-avatar")
const userMenu = document.getElementById("user-menu")

const loginForm = document.getElementById("login-form")
const registerForm = document.getElementById("register-form")
const authMessage = document.getElementById("auth-message")
const tabLogin = document.getElementById("tab-login")
const tabRegister = document.getElementById("tab-register")

const logoutBtn = document.getElementById("logout-btn")

const expenseForm = document.getElementById("expense-form")
const amountInput = document.getElementById("amount")
const expenseInput = document.getElementById("expense")
const categoryInput = document.getElementById("category")

const expenseList = document.getElementById("expense-list")
const expenseTotalValue = document.getElementById("expense-total")
const expenseCount = document.getElementById("expense-count")
const expenseMessage = document.getElementById("expense-message")

let sessionUser = null
let sessionToken = null
let expenses = []

const storage = {
  token: "refundToken",
  user: "refundUser",
  expenses: "refundExpenses",
}

const formatCurrencyBRL = (value) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const parseCurrency = (string) => {
  const cleaned = string.replace(/[^\d,]/g, "").replace(",", ".")
  return Number(parseFloat(cleaned) || 0)
}

const setMessage = (el, text, positive = false) => {
  el.textContent = text
  el.style.color = positive ? "#1f8459" : "#bf1d33"
}

const showAuth = () => {
  authScreen.classList.remove("hide")
  appScreen.classList.add("hide")
  userArea.classList.add("hide")
  authMessage.textContent = ""
}

const showApp = (user) => {
  sessionUser = user
  userNameEl.textContent = `Olá, ${user.name}`
  userArea.classList.remove("hide")
  authScreen.classList.add("hide")
  appScreen.classList.remove("hide")
  setMessage(authMessage, "", true)
}

const saveSession = (token, user) => {
  localStorage.setItem(storage.token, token)
  localStorage.setItem(storage.user, JSON.stringify(user))
  sessionToken = token
  sessionUser = user
}

const clearSession = () => {
  localStorage.removeItem(storage.token)
  localStorage.removeItem(storage.user)
  sessionToken = null
  sessionUser = null
}

const saveExpenses = () => {
  localStorage.setItem(storage.expenses, JSON.stringify(expenses))
}

const loadExpenses = () => {
  const saved = localStorage.getItem(storage.expenses)
  expenses = saved ? JSON.parse(saved) : []
}

const updateExpensesUI = () => {
  expenseList.innerHTML = ""
  expenses.forEach((item) => {
    const li = document.createElement("li")
    li.className = "expense"
    li.dataset.id = item.id

    const icon = document.createElement("img")
    icon.src = `img/${item.category}.svg`
    icon.alt = item.category

    const info = document.createElement("div")
    info.className = "expense-info"

    const title = document.createElement("strong")
    title.textContent = item.name

    const categorySpan = document.createElement("span")
    categorySpan.textContent = item.categoryLabel
    info.append(title, categorySpan)

    const value = document.createElement("span")
    value.className = "expense-amount"
    value.innerHTML = `<small>R$</small>${formatCurrencyBRL(item.amount).replace("R$", "")}`

    const remove = document.createElement("img")
    remove.className = "remove-icon"
    remove.src = "img/remove.svg"
    remove.alt = "remover"
    remove.onclick = () => {
      expenses = expenses.filter((entry) => entry.id !== item.id)
      saveExpenses()
      updateExpensesUI()
      updateTotals()
    }

    li.append(icon, info, value, remove)
    expenseList.append(li)
  })
  updateTotals()
}

const updateTotals = () => {
  const total = expenses.reduce((acc, item) => acc + Number(item.amount || 0), 0)
  expenseCount.textContent = `${expenses.length} ${expenses.length === 1 ? "despesa" : "despesas"}`
  expenseTotalValue.textContent = formatCurrencyBRL(total).replace("R$", "")
}

const createRefundOnServer = async ({ name, category, amount }) => {
  if (!sessionToken) return
  const payload = {
    name,
    category,
    amount: Number(amount),
    filename: `upload-${Date.now()}-${Math.random().toString(16).slice(2)}`,
  }

  const response = await fetch(`${API_URL}/refunds`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionToken}`,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const json = await response.json().catch(() => ({}))
    throw new Error(json.message || "Falha ao enviar reembolso ao servidor")
  }

  return response.json()
}

const init = () => {
  const tokenSaved = localStorage.getItem(storage.token)
  const userSaved = localStorage.getItem(storage.user)

  if (tokenSaved && userSaved) {
    try {
      const user = JSON.parse(userSaved)
      sessionToken = tokenSaved
      sessionUser = user
      showApp(user)
    } catch {
      clearSession()
      showAuth()
    }
  } else {
    showAuth()
  }

  loadExpenses()
  updateExpensesUI()
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  authMessage.textContent = ""

  const email = document.getElementById("login-email").value.trim().toLowerCase()
  const password = document.getElementById("login-password").value

  try {
    const response = await fetch(`${API_URL}/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    if (!response.ok) {
      const json = await response.json().catch(() => ({}))
      throw new Error(json.message || "Credenciais inválidas")
    }

    const { token, user } = await response.json()
    saveSession(token, user)
    showApp(user)
    setMessage(authMessage, "Login efetuado com sucesso", true)
  } catch (error) {
    setMessage(authMessage, error.message || "Erro ao fazer login")
  }
})

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  authMessage.textContent = ""

  const name = document.getElementById("register-name").value.trim()
  const email = document.getElementById("register-email").value.trim().toLowerCase()
  const password = document.getElementById("register-password").value
  const confirm = document.getElementById("register-password-confirm").value

  if (password !== confirm) {
    return setMessage(authMessage, "As senhas são diferentes")
  }

  try {
    const response = await fetch(`${API_URL}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    })

    if (!response.ok) {
      const json = await response.json().catch(() => ({}))
      throw new Error(json.message || "Falha ao cadastrar")
    }

    setMessage(authMessage, "Cadastro feito! Faça login agora", true)
    tabLogin.click()
    registerForm.reset()
  } catch (error) {
    setMessage(authMessage, error.message || "Erro ao cadastrar")
  }
})

tabLogin.addEventListener("click", () => {
  tabLogin.classList.add("active")
  tabRegister.classList.remove("active")
  loginForm.classList.remove("hide")
  registerForm.classList.add("hide")
  setMessage(authMessage, "", true)
})

tabRegister.addEventListener("click", () => {
  tabRegister.classList.add("active")
  tabLogin.classList.remove("active")
  registerForm.classList.remove("hide")
  loginForm.classList.add("hide")
  setMessage(authMessage, "", true)
})

logoutBtn.addEventListener("click", () => {
  clearSession()
  showAuth()
  setMessage(authMessage, "Você saiu com sucesso", true)
  userMenu.classList.add("hide")
})

userAvatar.addEventListener("click", (event) => {
  event.stopPropagation()
  userMenu.classList.toggle("hide")
})

document.addEventListener("click", () => {
  if (!userMenu.classList.contains("hide")) {
    userMenu.classList.add("hide")
  }
})

amountInput.addEventListener("input", () => {
  const justNumbers = amountInput.value.replace(/\D/g, "")
  const numeric = Number(justNumbers) / 100
  amountInput.value = formatCurrencyBRL(numeric)
})

expenseForm.addEventListener("submit", async (event) => {
  event.preventDefault()

  const name = expenseInput.value.trim()
  const category = categoryInput.value
  const amount = parseCurrency(amountInput.value)

  if (!name || !category || amount <= 0) {
    return setMessage(expenseMessage, "Preencha todos os dados corretamente")
  }

  const categoryLabel = categoryInput.options[categoryInput.selectedIndex].text

  const newExpense = {
    id: Date.now().toString(),
    name,
    category,
    categoryLabel,
    amount,
  }

  expenses.push(newExpense)
  saveExpenses()
  updateExpensesUI()
  expenseForm.reset()
  setMessage(expenseMessage, "Despesa adicionada com sucesso", true)

  if (sessionToken) {
    try {
      await createRefundOnServer({ name, category, amount })
    } catch (error) {
      setMessage(expenseMessage, "Salvo localmente, mas não foi possível enviar ao servidor", false)
      console.error(error)
    }
  }
})

expenseList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("remove-icon")) return
  const item = event.target.closest(".expense")
  if (!item) return
  expenses = expenses.filter((expense) => expense.id !== item.dataset.id)
  saveExpenses()
  updateExpensesUI()
})

init()
