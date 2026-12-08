/**
 * Portfolio content. Every fact here was checked against the repository (README, code, notebook outputs or .pbix layout)
 * during the audit of 8 Dec 2026.
 *
 * Result types (keep them honest):
 *   measured     - a number produced by the project's own code or notebook output
 *   finding      - an observation read from the project's analysis or charts
 *   benefit      - how the work could support a decision (not a claim that it did)
 *   illustrative - demo or synthetic output
 *
 * To add a project: copy one object, give it a unique id, set featured:true to show it on the home page.
 * visual.kind: "image" (real output from the repo), "structure" (pages/visuals read from a .pbix) or "flow" (workflow diagram).
 */
window.CATEGORIES = [
  { id: "scm", label: "Supply Chain & Manufacturing" },
  { id: "sales", label: "Sales Analytics & Forecasting" },
  { id: "bi", label: "Business Intelligence & Power BI" },
  { id: "eda", label: "Data Analytics & EDA" },
  { id: "ml", label: "Machine Learning" },
  { id: "ai", label: "AI Applications & Automation" }
];

window.PROJECTS = [
  {
    id: "forecasting-agent",
    featured: true,
    title: "Sales Forecasting Agent",
    repo: "AI_sales_forecasting_agent",
    repoPublic: false,
    categories: ["sales", "scm", "ml", "ai"],
    industry: "Manufacturing",
    status: "Working system, in active development",
    updated: "2026-12-06",
    tech: ["Python", "pandas", "statsmodels", "XGBoost", "FastAPI", "Streamlit", "SQLAlchemy", "PostgreSQL / SQLite", "Docker", "pytest", "LLM tool calling"],
    problem: "Planners forecast many SKUs by hand each month, with no record of which forecasts were reliable or what the demand means for raw materials.",
    summary: "A monthly forecasting system that tests every model on past months, picks the best one per SKU and horizon, issues versioned 6-month forecasts with ranges, and converts demand into raw-material requirements through the bill of materials.",
    visual: { kind: "flow", caption: "Workflow diagram of the monthly cycle", steps: ["Upload month", "Validate", "Score last forecasts", "Backtest models", "Pick champions", "Forecast + ranges", "BOM explosion", "Alerts + AI analyst"] },
    case: {
      problem: "In a monthly S&OP cycle, the forecast is often a spreadsheet rebuilt by hand. Nobody can say which SKUs are forecast well, whether the plan is biased, or how a change in demand moves raw-material needs. Errors are found after stock runs short or piles up.",
      objectives: [
        "Forecast monthly unit sales per SKU, 1 to 6 months ahead, with an honest uncertainty range.",
        "Only use a model for a SKU if it beats a simple baseline on that SKU's history.",
        "Keep every forecast run so accuracy can be checked once actuals arrive.",
        "Turn the final forecast into raw-material requirements using the bill of materials.",
        "Let planners ask questions in plain language without the AI inventing numbers."
      ],
      data: "Monthly SKU sales history uploaded as Excel or CSV, optional sales plans, and a multi-level BOM (finished good to semi-finished to raw material). The public version of the repository is being rebuilt with a synthetic demo dataset, so no company data is shown here.",
      prep: [
        "Schema checks on every upload; duplicate months and gaps are rejected, and revisions are logged.",
        "One row per SKU-month from first sale onward; missing months become flagged zeros.",
        "Lifecycle labels (active, intermittent, new, discontinued) and demand pattern (smooth, erratic, intermittent, lumpy).",
        "BOM validation that reports every problem with its Excel row instead of silently dropping it."
      ],
      method: [
        "Walk-forward backtest: for each past month and horizon (1, 2, 3, 6), each model sees only data available at that time.",
        "Candidates: naive, 3-month average, seasonal naive, SES, segment-seasonal SES, Holt-Winters, TSB for intermittent demand, Ridge and XGBoost on lag features, and blends.",
        "Champion selection by skill against the naive forecast. A SKU keeps its own model only if it is at least 10% better on its own months.",
        "80% ranges from the backtest's error distribution by model, horizon and volume class, widened beyond the tested horizon.",
        "Monitoring for accuracy deterioration, persistent bias and demand step changes."
      ],
      implementation: [
        "Modular Python package: data, features, forecasting, materials, database, API, agent.",
        "FastAPI REST API with API-key tenants (keys stored as SHA-256 hashes) and a Streamlit dashboard.",
        "Append-only forecast runs and model versions, so any month's forecast history can be compared with the actual.",
        "AI analyst that can only answer through tools returning computed data; the prompt forbids numbers not in tool results.",
        "Docker and docker-compose with PostgreSQL; secrets from environment variables; audit log of uploads, overrides and agent calls."
      ],
      results: [
        { type: "measured", text: "160 automated tests across data checks, backtesting, model selection, materials planning and the API." },
        { type: "measured", text: "Every forecast is versioned and every model choice is stored with its backtest scores." },
        { type: "benefit", text: "Planners can see which SKUs are forecast reliably and where to spend review time." },
        { type: "benefit", text: "Raw-material requirements update automatically when the forecast or BOM changes." }
      ],
      implications: [
        "Production and purchasing plans start from a forecast with a known error range instead of a single number.",
        "Bias in the sales plan becomes visible month by month, which supports S&OP discussions.",
        "Planner overrides are recorded and scored, so judgement can be compared with the model over time."
      ],
      limitations: [
        "Uses sales history only: no prices, promotions or stock-outs as inputs.",
        "Net material requirements against stock and open purchase orders are planned, not yet built.",
        "Public demo with synthetic data is in progress; a live walkthrough is available on request."
      ],
      visuals: []
    }
  },
  {
    id: "supply-chain-dashboard",
    featured: true,
    title: "Supply Chain Analytics Dashboard",
    repo: "Full-Supply-chain",
    repoPublic: true,
    categories: ["scm", "bi"],
    industry: "Consumer goods (skincare, haircare, cosmetics)",
    status: "Complete",
    updated: "2026-09-09",
    tech: ["Power BI", "DAX", "SQL", "Excel", "Data modelling"],
    problem: "Sales, inventory, supplier and logistics figures sit in separate places, so trade-offs between cost, lead time and availability are hard to see.",
    summary: "A three-page Power BI report linking demand, supplier and inventory performance, and transport and manufacturing efficiency, filterable by product type, supplier and location.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file, not a screenshot", pages: [
      { name: "Sales", items: ["Revenue, units sold, availability KPIs", "Revenue by product type", "Revenue by customer demographic", "SKU revenue table"] },
      { name: "Inventory & suppliers", items: ["Order quantity by SKU and supplier", "Shipping cost by carrier", "Avg shipping time, carriers A/B/C", "Cost by location and supplier"] },
      { name: "Operations & transport", items: ["Manufacturing cost and profit", "Defect rate by product type", "Lead time by supplier", "Route A/B/C efficiency"] }
    ] },
    case: {
      problem: "A planning team needs to know which products drive revenue, which suppliers and carriers cost the most or take longest, and where quality or lead-time problems sit. When those figures live in separate sheets, nobody sees the whole chain at once.",
      objectives: [
        "Put sales, inventory, supplier and logistics measures in one report.",
        "Let users filter every page by product type, supplier and location.",
        "Show cost, lead time and quality side by side so trade-offs are visible."
      ],
      data: "A product-level supply chain dataset covering sales, availability, order quantities, suppliers, carriers, shipping costs, lead times, defect rates, routes and transport modes across three product types. The original source is not stated in the repository.",
      prep: [
        "Data structured with SQL for reporting, as described in the README.",
        "Calculated measures in DAX for profit, average shipping time per carrier and route efficiency."
      ],
      method: [
        "Page 1 looks at demand: revenue, units sold and availability by product type and customer demographic.",
        "Page 2 looks at supply: order quantities by SKU and supplier, shipping cost by carrier, and cost by location.",
        "Page 3 looks at operations: manufacturing cost, defect rates, supplier lead times and route efficiency by transport mode."
      ],
      implementation: [
        "Three linked report pages with page navigation and shared slicers.",
        "KPI cards on each page, with donut, bar, stacked bar and matrix visuals chosen for composition, comparison and ranking."
      ],
      results: [
        { type: "finding", text: "The report puts supplier lead time, shipping cost and defect rate on the same filter context, so one supplier can be judged on all three at once." },
        { type: "benefit", text: "Supports supplier reviews and carrier selection with cost, speed and quality in one view." },
        { type: "benefit", text: "Highlights product types where availability is low relative to revenue, a starting point for inventory policy." }
      ],
      implications: [
        "A procurement or planning lead can prepare a supplier review from one report instead of several spreadsheets.",
        "The same structure can be connected to an ERP export and refreshed monthly."
      ],
      limitations: [
        "Static dataset; no scheduled refresh is configured.",
        "Descriptive analysis only, with no forecasting or optimisation."
      ],
      visuals: []
    }
  },
  {
    id: "scms-shipments",
    featured: true,
    title: "Global Health Supply Chain: Shipment Cost and Delay Analysis",
    repo: "EDA",
    repoPublic: true,
    categories: ["scm", "eda"],
    industry: "Logistics and health supply chain",
    status: "Complete",
    updated: "2025-10-30",
    tech: ["Python", "pandas", "NumPy", "Matplotlib", "seaborn"],
    problem: "Freight cost and delivery reliability vary by mode, country and vendor, and a logistics team needs to know where the cost and the delays come from.",
    summary: "Exploratory analysis of 10,324 shipments in the public SCMS delivery history dataset, comparing freight cost, weight, vendors, countries and delivery delays by shipment mode.",
    visual: { kind: "image", src: "assets/scms-delays-by-mode.webp", alt: "Bar chart of average delivery delay in days by shipment mode: air, truck and air charter below zero, ocean above zero", caption: "Chart from the project notebook (cropped)" },
    case: {
      problem: "A global distribution programme ships by air, truck, air charter and ocean to dozens of countries. The team wants to know which modes and lanes drive freight cost and which ones deliver late.",
      objectives: [
        "Profile the shipment data and its quality.",
        "Compare freight cost and weight across modes, countries and vendors.",
        "Measure delivery delay against the scheduled date by mode."
      ],
      data: "SCMS Delivery History dataset (public): 10,324 shipment records with 33 columns, including country, vendor, shipment mode, scheduled and actual delivery dates, line item quantity and value, weight and freight cost.",
      prep: [
        "Checked duplicates (none found) and missing values by column.",
        "Selected 15 analysis columns, leaving 10,266 records after cleaning.",
        "Filled missing shipment modes with the most common mode.",
        "Parsed dates and created Delay_Days as delivered date minus scheduled date.",
        "Set missing or non-numeric freight costs to zero before computing totals."
      ],
      method: [
        "Univariate analysis: shipments by country, mode share, freight cost, quantity and weight distributions, top vendors.",
        "Bivariate analysis: weight and delay by mode, freight cost against weight, freight cost by country and mode.",
        "Multivariate analysis: freight cost by country, mode and vendor; correlation heatmap; pair plot."
      ],
      implementation: [
        "Jupyter notebook with a reusable chart-styling function so every chart carries a title, subtitle and insight panel.",
        "Monthly resampling to show shipment volume over time."
      ],
      results: [
        { type: "finding", text: "Air carried about 63% of shipments, truck 27%, air charter 5% and ocean 4%." },
        { type: "finding", text: "On average, ocean shipments arrived after the scheduled date (about 6 days late), while air, truck and air charter arrived ahead of schedule." },
        { type: "finding", text: "South Africa had the most shipments; Nigeria had the highest total freight cost among the top 10 countries." },
        { type: "benefit", text: "Lane-level cost and delay comparisons point to where mode changes or vendor renegotiation would matter most." }
      ],
      implications: [
        "Ocean freight needs earlier dispatch or buffer stock if it is used for time-sensitive items.",
        "High-cost countries are the first places to review consolidation or mode mix."
      ],
      limitations: [
        "Descriptive only: no cost model or causal analysis of delays.",
        "Delay is measured against the scheduled date in the data, which may itself have been revised.",
        "Freight costs recorded as text (for example, included in commodity cost) count as zero, so country totals are understated."
      ],
      visuals: [
        { src: "assets/scms-delays-by-mode.webp", caption: "Average delay in days by shipment mode (below zero means early)" },
        { src: "assets/scms-freight-by-country.webp", caption: "Total freight cost, top 10 countries" },
        { src: "assets/scms-shipments-by-country.webp", caption: "Shipment count, top 10 countries" },
        { src: "assets/scms-shipments-over-time.webp", caption: "Shipments per month, 2006 to 2015" }
      ]
    }
  },
  {
    id: "churn-prediction",
    featured: true,
    title: "Customer Churn Prediction with a Power BI Dashboard",
    repo: "Customer-Churn-Analysis",
    repoPublic: true,
    categories: ["ml", "bi"],
    industry: "Telecom and subscription services",
    status: "Complete",
    updated: "2025-11-09",
    tech: ["Python", "pandas", "scikit-learn", "Random Forest", "Power BI", "DAX"],
    problem: "Retention teams find out a customer is leaving only after they have left.",
    summary: "A random forest classifier that scores customers for churn risk, with the scores and churn drivers delivered in a three-page Power BI report for the retention team.",
    visual: { kind: "image", src: "assets/churn-feature-importance.webp", alt: "Horizontal bar chart of feature importances; contract type, total revenue and total charges are highest", caption: "Chart from the project notebook" },
    case: {
      problem: "Losing a subscriber costs more than keeping one, but retention offers are expensive to send to everyone. The team needs to know who is most likely to leave and why.",
      objectives: [
        "Predict which customers are likely to churn.",
        "Identify the factors most associated with churn.",
        "Give the retention team a dashboard of at-risk customers they can act on."
      ],
      data: "Telecom customer records with demographics, contract, payment method, services, charges, revenue and churn status. A second sheet of new customers is scored after training. The original source is not stated in the repository.",
      prep: [
        "Dropped the customer ID and the churn category and churn reason columns, which are only known after a customer leaves.",
        "Label-encoded 19 categorical fields and mapped status to stayed (0) or churned (1).",
        "80/20 train-test split, with the test set holding 1,202 customers."
      ],
      method: [
        "Random forest classifier (100 trees).",
        "Evaluation with a confusion matrix and per-class precision and recall.",
        "Feature importance to rank churn drivers.",
        "Predictions written out for Power BI."
      ],
      implementation: [
        "Power BI Summary page: churn rate by contract, payment method, age group, tenure group, internet type and state, plus churn category.",
        "Churn Prediction page: list of predicted churners with monthly charge and revenue, broken down by profile.",
        "Churn Reason page: churn counts by stated reason."
      ],
      results: [
        { type: "measured", text: "On the 1,202 test customers, the model identified 229 of 355 churners (65% recall) with 78% precision." },
        { type: "measured", text: "For customers who stayed, precision was 86% and recall 92%." },
        { type: "finding", text: "Contract type was the strongest churn driver, followed by total revenue, total charges and monthly charge." },
        { type: "benefit", text: "Retention offers can be aimed at the customers most likely to leave instead of the whole base." }
      ],
      implications: [
        "Contract type points to a concrete lever: moving month-to-month customers onto longer contracts.",
        "A third of churners are still missed at the default threshold, so the threshold should be set from the cost of a missed churner against the cost of an offer."
      ],
      limitations: [
        "Default 0.5 threshold; no threshold tuning or class weighting yet.",
        "Single train-test split without cross-validation.",
        "Total revenue and total charges are cumulative, so they partly measure tenure; scores for brand-new customers may be less reliable than the test figures suggest.",
        "No time element: the model does not say when a customer will leave."
      ],
      visuals: [
        { src: "assets/churn-feature-importance.webp", caption: "Random forest feature importance" }
      ]
    }
  },
  {
    id: "ecommerce-sql",
    featured: true,
    title: "E-commerce Sales and Credit Risk with SQL and Power BI",
    repo: "E-COMMERCE-ANALSIS",
    repoPublic: true,
    categories: ["sales", "bi"],
    industry: "Wholesale and e-commerce",
    status: "Complete",
    updated: "2025-11-07",
    tech: ["MySQL", "SQL (CTEs, window functions)", "Power BI", "DAX", "Excel"],
    problem: "Sales managers need to see revenue and profit by market, and to catch customers who exceed their credit limit or receive late shipments.",
    summary: "SQL analysis on the classicmodels sample database, feeding a two-page Power BI dashboard with a sales and net-profit toggle and a profit decomposition tree.",
    visual: { kind: "structure", caption: "Report and query structure read from the repository, not a screenshot", pages: [
      { name: "SQL analysis", items: ["Customers over credit limit (running total)", "Customers hit by late shipping", "Products bought together", "Sales change vs previous order"] },
      { name: "Sales overview 1", items: ["Total sales, orders, avg order value", "Trends: USA vs rest of world", "Sales / net profit toggle", "By product line and country"] },
      { name: "Sales overview 2", items: ["Net profit decomposition tree", "By customer country and product line", "Monthly sales table"] }
    ] },
    case: {
      problem: "A wholesale business selling to customers in many countries needs a regular view of sales and profit by market, and early warning when customers exceed credit limits or shipments arrive late.",
      objectives: [
        "Answer recurring commercial questions with reusable SQL.",
        "Build a dashboard that switches between sales and net profit.",
        "Flag credit and delivery risks at customer level."
      ],
      data: "The classicmodels MySQL sample database (orders, order details, customers, products, offices).",
      prep: [
        "Joined orders, order lines, customers, products and offices in CTEs.",
        "Created a MySQL view as the Power BI source.",
        "Computed sales value as quantity times price, and net profit as sales minus cost of sales."
      ],
      method: [
        "Running total of customer sales against credit limit to find the order where a customer first goes over.",
        "Late shipping flag: shipped date plus 3 days compared with the required date.",
        "Self-join on order lines to find product lines bought together.",
        "Window function to compare each order's value with the customer's previous order."
      ],
      implementation: [
        "Eight SQL scripts in the repository, one per business question.",
        "Power BI page 1: KPI cards, trend lines grouped USA vs rest of world, a bookmark-driven sales and net-profit toggle.",
        "Power BI page 2: decomposition tree of net profit by customer country and product line, plus a monthly table."
      ],
      results: [
        { type: "finding", text: "Queries return the specific customers and orders that breach credit limits or ship late, ready for follow-up." },
        { type: "benefit", text: "Credit control and customer service get a named list instead of a monthly total." },
        { type: "benefit", text: "Product-line pairs bought together support bundling and cross-sell decisions." }
      ],
      implications: [
        "The same queries can run on a live order database and refresh the dashboard on a schedule."
      ],
      limitations: [
        "Sample database, so findings illustrate the method rather than a real business.",
        "Late-shipping rule uses a fixed 3-day transit assumption."
      ],
      visuals: []
    }
  },
  {
    id: "rfm-segmentation",
    featured: true,
    title: "RFM Customer Segmentation Dashboard",
    repo: "rfm-customer-sengmentation-analysis",
    repoPublic: true,
    categories: ["sales", "bi"],
    industry: "Retail and e-commerce",
    status: "Complete, no README yet",
    updated: "2025-08-23",
    tech: ["Power BI", "DAX", "RFM analysis"],
    problem: "Marketing treats all customers the same, so loyal buyers and lapsing ones get the same messages.",
    summary: "A four-page Power BI report that segments online customers by recency, frequency and monetary value and pairs each segment with a suggested marketing action.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file, not a screenshot", pages: [
      { name: "Demographics", items: ["Sales and customer count", "Sales by gender and marital status", "Sales by age band", "Sales by country (map)"] },
      { name: "Segmentation", items: ["Customers by segment", "Sales by segment", "Recency, frequency, monetary by segment"] },
      { name: "Details & actions", items: ["Customer list by segment", "Segment description", "Marketing action per segment"] }
    ] },
    case: {
      problem: "An online retailer wants to know which customers are its best, which are slipping away and which are new, so it can spend marketing budget where it changes behaviour.",
      objectives: [
        "Score each customer on recency, frequency and monetary value.",
        "Group customers into segments and describe each one.",
        "Attach a recommended marketing action to every segment."
      ],
      data: "Microsoft's AdventureWorks sample data warehouse: internet sales facts with customer, product and geography dimensions.",
      prep: [
        "Built an RFM table from internet sales by customer.",
        "Created age bands and a segment table for sorting and labelling."
      ],
      method: [
        "Recency, frequency and monetary scores per customer, combined into named segments.",
        "Segment profiles compared on customer count, sales and average R, F and M."
      ],
      implementation: [
        "Four report pages: customer demographics, segmentation, customer details and segment descriptions with marketing actions.",
        "Page navigator and product slicer across pages."
      ],
      results: [
        { type: "finding", text: "Each segment is shown with its size, sales contribution and RFM profile, alongside a written marketing action." },
        { type: "benefit", text: "Lets a marketing team choose retention, win-back or upsell campaigns by segment." }
      ],
      implications: [
        "The same model can run on a Shopify or WooCommerce order export with little change."
      ],
      limitations: [
        "Sample data; segment sizes describe AdventureWorks, not a real store.",
        "The repository has the .pbix only. A README with screenshots is still to be added."
      ],
      visuals: []
    }
  },

  /* ---- Further projects (cards only) ---- */
  {
    id: "healthcare-rcm", title: "Healthcare Revenue Cycle Dashboard", repo: "healthcare", repoPublic: true,
    categories: ["bi"], industry: "Healthcare finance", status: "Complete, no README yet", updated: "2025-08-23",
    tech: ["Power BI", "DAX"],
    problem: "Hospital finance teams need to track collections, claim denials and ageing receivables across facilities.",
    summary: "Four-page report covering gross and net collection rates, denied claims and root causes, AR ageing buckets with days sales outstanding, payer rejection and clean claim ratio.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file", pages: [
      { name: "Collections", items: ["Charges, payments", "Gross / net collection rate"] },
      { name: "Denials", items: ["Denied claims trend", "Denial root causes"] },
      { name: "AR & DSO", items: ["AR ageing buckets", "DSO trend and variance"] }
    ] }
  },
  {
    id: "shopify-sales", title: "Shopify Sales Performance Dashboard", repo: "SHOPIFY-SALES-ANALYSIS", repoPublic: true,
    categories: ["sales", "bi"], industry: "E-commerce", status: "Complete", updated: "2025-08-25",
    tech: ["Power BI", "Power Query", "DAX"],
    problem: "Store owners need one view of sales, customers and retention instead of separate Shopify reports.",
    summary: "Net sales, average order value, repeat rate, lifetime value and purchase frequency, with sales by province, city, hour, payment gateway and product type. Built on synthetic Shopify-style data.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file", pages: [
      { name: "Sales", items: ["Net sales, quantity, AOV", "By hour and product type"] },
      { name: "Customers", items: ["Single vs repeat customers", "LTV, repeat rate, frequency"] },
      { name: "Geography", items: ["Sales by province and city", "Payment gateway split"] }
    ] }
  },
  {
    id: "marketing-campaign", title: "Marketing Campaign ROI Analysis", repo: "marketing-campaign-analysis", repoPublic: true,
    categories: ["sales", "bi"], industry: "Marketing", status: "Complete, no README yet", updated: "2025-08-23",
    tech: ["Power BI", "DAX"],
    problem: "Marketing spend is spread across campaigns and regions without a clear view of return.",
    summary: "One-page report comparing spend, revenue and ROI by campaign, region and campaign type, with the best campaign highlighted.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file", pages: [
      { name: "Campaign overview", items: ["Spend, revenue, ROI KPIs", "Spend vs revenue by region", "ROI by campaign and type"] }
    ] }
  },
  {
    id: "amazon-sales", title: "Amazon Fashion Sales Analysis", repo: "AMAZON-SALES", repoPublic: true,
    categories: ["sales", "bi"], industry: "E-commerce", status: "Complete", updated: "2025-08-24",
    tech: ["Power BI", "DAX"],
    problem: "A seller needs to see which products, states and delivery types drive sales.",
    summary: "Sales by state, product and delivery type, product ratings and a sales trend, filterable by category, on a public learning dataset.",
    visual: { kind: "structure", caption: "Report structure read from the .pbix file", pages: [
      { name: "Sales overview", items: ["Sales by state and product", "Delivery type split", "Ratings and trend"] }
    ] }
  },
  {
    id: "mall-segmentation", title: "Mall Customer Segmentation with K-Means", repo: "Mall-Customer-Segmentation", repoPublic: true,
    categories: ["ml", "eda"], industry: "Retail", status: "Complete", updated: "2025-08-20",
    tech: ["Python", "scikit-learn", "K-Means", "seaborn"],
    problem: "A retailer wants customer groups it can target with different offers.",
    summary: "K-Means clustering of 200 mall customers on annual income and spending score, with the number of clusters chosen by the elbow method. Five groups, from high-income high-spenders to low-income low-spenders.",
    visual: { kind: "image", src: "assets/mall-clusters.webp", alt: "Scatter plot of customers by annual income and spending score coloured into five clusters", caption: "Chart from the project notebook" }
  },
  {
    id: "student-performance-ml", title: "End-to-End ML Pipeline: Student Performance", repo: "mlproject", repoPublic: true,
    categories: ["ml"], industry: "Education (learning project)", status: "Complete, bootcamp project", updated: "2026-10-20",
    tech: ["Python", "scikit-learn", "CatBoost", "XGBoost", "Flask", "AWS Elastic Beanstalk", "GitHub Actions"],
    problem: "Practice project: predict a student's maths score from background and other test scores.",
    summary: "Modular training pipeline comparing nine regressors, served through a Flask form, with deployment configuration for AWS. Ridge and linear regression scored best, with R² of about 0.88 on the test set.",
    visual: { kind: "flow", caption: "Pipeline diagram", steps: ["Ingest", "Transform", "Train 9 models", "Select best", "Flask app", "AWS deploy"] }
  },
  {
    id: "network-security-ml", title: "Phishing Detection ML Pipeline", repo: "ML-end-to-end-project", repoPublic: true,
    categories: ["ml", "ai"], industry: "Cybersecurity (learning project)", status: "Complete, bootcamp project", updated: "2026-11-10",
    tech: ["Python", "scikit-learn", "MongoDB", "MLflow", "FastAPI", "Docker", "AWS S3"],
    problem: "Practice project: classify websites as phishing or legitimate from URL and site features.",
    summary: "Production-style pipeline with data ingestion from MongoDB, schema validation, transformation, five candidate classifiers, MLflow experiment tracking, a FastAPI train and predict service, and Docker.",
    visual: { kind: "flow", caption: "Pipeline diagram", steps: ["MongoDB", "Validate schema", "Transform", "Train + MLflow", "FastAPI", "Docker"] }
  }
];
