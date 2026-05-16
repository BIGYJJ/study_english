# Task 1.1: 输入校验层

## 技术方案

安装 zod，创建 schema 定义 + 验证中间件，覆盖所有 POST/PUT/DELETE 路由。

## 影响文件

- Create: `server/src/lib/validation.js` — zod schemas
- Create: `server/src/middleware/validation.js` — validation middleware
- Modify: `server/src/routes/auth.js` — apply validation
- Modify: `server/src/routes/words.js` — apply validation
- Modify: `server/src/routes/articles.js` — apply validation
- Modify: `server/src/routes/mistakes.js` — apply validation
- Modify: `server/src/routes/ai.js` — apply validation
- Create: `server/src/lib/__tests__/validation.test.js` — schema tests
- Create: `server/src/middleware/__tests__/validation.test.js` — middleware tests

## Step-by-step

### Step 1: Install zod
```bash
cd server && npm install zod
```

### Step 2: Create validation schemas
Define schemas for: registerInput, loginInput, addWordInput, reviewWordInput, createArticleInput, addMistakeInput, deleteMistakeParams, aiExplainInput, aiExamplesInput, aiReadingQuestionInput, aiReviewWritingInput

### Step 3: Create validation middleware
`validate(schema)` — validates req.body (or req.params for DELETE) against zod schema, returns 400 with structured error if invalid.

### Step 4: Apply to all routes
Replace manual checks with `validate(schema)` middleware.

### Step 5: Write tests
- Schema tests: verify each schema rejects invalid input and accepts valid input
- Middleware tests: verify 400 response for invalid input, passes valid input through

## 回滚
Remove zod, remove validation files, restore manual checks.
