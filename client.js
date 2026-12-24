(() => {
  // client/constants.js
  var PACKAGE_NAME = "dsh-jira-board";
  var NS = "jiraPanel";
  var TAB_KIND = `${PACKAGE_NAME}/jira`;
  var RPC_PATH = "/api/dsh-jira-board/rpc";
  var ATTACHMENT_PATH = "/api/dsh-jira-board/attachment";
  var ANALYSIS_SKILL = "jira-issue-analysis";
  var DEFAULT_SITE = "";
  var DEFAULT_FILTERS = {
    projects: [],
    issueTypes: [],
    statuses: [],
    priorities: [],
    assignee: "currentUser",
    text: "",
    unresolvedOnly: true
  };
  var LOCALIZED_ERROR_CODES = /* @__PURE__ */ new Set([
    "host-unreachable",
    "not-connected",
    "invalid-credentials",
    "unauthorized",
    "forbidden",
    "timeout",
    "network",
    "credentials-failed",
    "too-large"
  ]);
  var INJECT = ["slots", "locale", "sidebarRightTabs", "sidebarRight", "sessions", "uiWorkspace", "remote", "remote.skills"];

  // client/dictionaries.js
  var DICTIONARIES = {
    zh: {
      "title": "Jira \u9762\u677F",
      "chipTitle": "Jira",
      "loading": "\u6B63\u5728\u8FDE\u63A5 Jira\u2026",
      "retry": "\u91CD\u8BD5",
      "guide.description": "\u67E5\u770B\u6307\u6D3E\u7ED9\u4F60\u7684 issue\uFF0C\u70B9\u5F00\u8BC4\u8BBA\u6216\u6D41\u8F6C\u72B6\u6001\u3002",
      "setup.title": "\u8FDE\u63A5 Jira",
      "setup.hint": "\u586B\u5199 Jira \u5730\u5740\u4E0E\u4E2A\u4EBA\u8BBF\u95EE\u4EE4\u724C\uFF08PAT\uFF09\u3002\u4EE4\u724C\u4FDD\u5B58\u5728\u672C\u673A DSH \u51ED\u636E\u5B58\u50A8\u4E2D\uFF0C\u53EA\u4F1A\u53D1\u9001\u7ED9\u4F60\u586B\u5199\u7684 Jira \u7AD9\u70B9\u3002",
      "setup.site": "Jira \u5730\u5740",
      "setup.sitePlaceholder": "https://jira.example.com",
      "setup.pat": "\u4E2A\u4EBA\u8BBF\u95EE\u4EE4\u724C\uFF08PAT\uFF09",
      "setup.patPlaceholder": "\u7C98\u8D34 PAT",
      "setup.connect": "\u4FDD\u5B58\u5E76\u8FDE\u63A5",
      "setup.connecting": "\u6B63\u5728\u8FDE\u63A5\u2026",
      "setup.errorSite": "\u8BF7\u586B\u5199 Jira \u5730\u5740\u3002",
      "setup.errorPat": "\u8BF7\u586B\u5199 PAT\u3002",
      "settings": "\u8FDE\u63A5\u8BBE\u7F6E",
      "refresh": "\u5237\u65B0",
      "back": "\u8FD4\u56DE\u5217\u8868",
      "filter.label": "JQL \u6216\u73B0\u6709\u7B5B\u9009\u5668",
      "filter.placeholder": "\u9ED8\u8BA4\u6307\u6D3E\u7ED9\u6211\uFF1B\u53EF\u7C98\u8D34 JQL\u3001\u7B5B\u9009\u5668 ID \u6216\u7B5B\u9009\u5668\u94FE\u63A5",
      "filter.query": "\u67E5\u8BE2",
      "filter.saved": "\u7B5B\u9009\u5668\uFF1A{name}",
      "filters.project": "\u9879\u76EE",
      "filters.toggle": "\u7B5B\u9009",
      "filters.removeFilter": "\u6E05\u9664\u8BE5\u6761\u4EF6",
      "filters.findProject": "\u67E5\u627E\u9879\u76EE\u2026\u2026",
      "filters.noMatch": "\u6CA1\u6709\u5339\u914D\u7684\u9009\u9879",
      "filters.clearSearch": "\u6E05\u7A7A\u641C\u7D22",
      "filters.issueType": "\u7C7B\u578B",
      "filters.findIssueType": "\u67E5\u627E\u7C7B\u578B\u2026\u2026",
      "filters.status": "\u72B6\u6001",
      "filters.findStatus": "\u67E5\u627E\u72B6\u6001\u2026\u2026",
      "filters.priority": "\u4F18\u5148\u7EA7",
      "filters.findPriority": "\u67E5\u627E\u4F18\u5148\u7EA7\u2026\u2026",
      "filters.assignee": "\u7ECF\u529E\u4EBA",
      "filters.unresolved": "\u53EA\u770B\u672A\u89E3\u51B3",
      "filters.text": "\u5305\u542B\u6587\u672C",
      "filters.textPlaceholder": "\u6458\u8981\u3001\u63CF\u8FF0\u6216\u8BC4\u8BBA",
      "filters.all": "\u5168\u90E8",
      "filters.currentUser": "\u5F53\u524D\u7528\u6237",
      "filters.customUser": "\u6307\u5B9A\u7528\u6237",
      "filters.userPlaceholder": "Jira \u7528\u6237\u540D",
      "filters.search": "\u641C\u7D22",
      "filters.reset": "\u91CD\u7F6E",
      "filters.advanced": "\u9AD8\u7EA7",
      "filters.basic": "\u7B80\u5355\u8FC7\u6EE4",
      "filters.done": "\u5B8C\u6210",
      "filters.loadingOptions": "\u6B63\u5728\u8BFB\u53D6\u7B5B\u9009\u9009\u9879\u2026",
      "filters.optionsFailed": "\u7B5B\u9009\u9009\u9879\u8BFB\u53D6\u5931\u8D25\uFF0C\u4ECD\u53EF\u76F4\u63A5\u641C\u7D22\u3002",
      "list.loading": "\u6B63\u5728\u8BFB\u53D6\u95EE\u9898\u2026",
      "list.empty": "\u6CA1\u6709\u5339\u914D\u7684\u95EE\u9898\u3002",
      "list.more": "\u52A0\u8F7D\u66F4\u591A",
      "list.loadingMore": "\u6B63\u5728\u52A0\u8F7D\u2026",
      "list.progress": "\u5DF2\u663E\u793A {loaded} / {total}",
      "list.untitled": "\uFF08\u65E0\u6807\u9898\uFF09",
      "list.unknownStatus": "\u672A\u77E5\u72B6\u6001",
      "list.noPriority": "\u65E0\u4F18\u5148\u7EA7",
      "list.versions": "\u5F71\u54CD\u7248\u672C",
      "list.labels": "\u6807\u7B7E",
      "list.reporter": "\u62A5\u544A\u4EBA",
      "detail.loading": "\u6B63\u5728\u8BFB\u53D6\u8BE6\u60C5\u2026",
      "detail.openInJira": "\u5728 Jira \u4E2D\u6253\u5F00",
      "detail.priorityLabel": "\u4F18\u5148\u7EA7",
      "detail.typeLabel": "\u7C7B\u578B",
      "detail.attachments": "\u9644\u4EF6\uFF08{count}\uFF09",
      "analyze.new": "\u65B0\u5EFA\u5206\u6790\u4F1A\u8BDD",
      "analyze.copy": "\u590D\u5236\u63D0\u793A\u8BCD",
      "analyze.sent": "\u5DF2\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u3002",
      "analyze.draft": "\u5DF2\u65B0\u5EFA\u4F1A\u8BDD\u5E76\u586B\u5165\u5206\u6790\u63D0\u793A\u8BCD\uFF0C\u56DE\u8F66\u5373\u53EF\u5F00\u59CB\u3002",
      "analyze.copied": "\u63D0\u793A\u8BCD\u5DF2\u590D\u5236\u3002",
      "analyze.failed": "\u65E0\u6CD5\u53D1\u8D77\u5206\u6790\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002",
      "analyze.title": "\u5206\u6790\u8BBE\u7F6E",
      "analyze.skills": "\u989D\u5916 Skill",
      "analyze.skillsNone": "\u4E0D\u989D\u5916\u9009\u62E9",
      "analyze.skillsSearch": "\u641C\u7D22 Skill\u2026\u2026",
      "analyze.skillsLoading": "\u6B63\u5728\u8BFB\u53D6\u5DF2\u5B89\u88C5 Skill\u2026\u2026",
      "analyze.skillsFailed": "\u65E0\u6CD5\u8BFB\u53D6\u5DF2\u5B89\u88C5 Skill\u3002",
      "analyze.source": "\u6E90\u7801\u8DEF\u5F84",
      "analyze.sourceChoose": "\u9009\u62E9\u6587\u4EF6\u5939",
      "analyze.sourceHint": "\u9009\u62E9\u4E00\u4E2A Git \u4ED3\u5E93\u6587\u4EF6\u5939\uFF1B\u53EF\u70B9\u51FB + \u6DFB\u52A0\u591A\u4E2A\u3002",
      "analyze.branch": "\u5206\u652F",
      "analyze.branchPlaceholder": "\u5148\u9009\u62E9\u6E90\u7801\u8DEF\u5F84",
      "analyze.branchNone": "\u5F53\u524D\u4ED3\u5E93\u6CA1\u6709\u672C\u5730\u5206\u652F",
      "analyze.branchLoading": "\u6B63\u5728\u8BFB\u53D6\u5206\u652F\u2026",
      "analyze.branchFailed": "\u8BFB\u53D6\u5206\u652F\u5931\u8D25\uFF1A{message}",
      "analyze.add": "\u6DFB\u52A0\u4E00\u4E2A\u4ED3\u5E93",
      "analyze.remove": "\u79FB\u9664\u6B64\u4ED3\u5E93",
      "analyze.enabled": "\u5DF2\u5C31\u7EEA",
      "analyze.disabledHint": "\u9009\u62E9\u81F3\u5C11\u4E00\u4E2A\u6E90\u7801\u8DEF\u5F84\u53CA\u5BF9\u5E94\u5206\u652F\u540E\u624D\u80FD\u5206\u6790\uFF1B\u8BFB\u53D6\u5206\u652F\u65F6\u8BF7\u7A0D\u5019\u3002",
      "analyze.pickerUnavailable": "\u5F53\u524D\u73AF\u5883\u65E0\u6CD5\u6253\u5F00\u6587\u4EF6\u9009\u62E9\u5668\u3002",
      "analyze.run": "\u5206\u6790",
      "analyze.running": "\u6B63\u5728\u53D1\u9001\u2026",
      "analyze.current": "\u5728\u5F53\u524D\u4F1A\u8BDD\u5206\u6790",
      "detail.comments": "\u8BC4\u8BBA\uFF08{count}\uFF09",
      "detail.commentsTitle": "\u8BC4\u8BBA",
      "detail.commentsEmpty": "\u8FD8\u6CA1\u6709\u8BC4\u8BBA\u3002",
      "detail.commentsOmitted": "\u4EC5\u663E\u793A\u6700\u8FD1 {shown} \u6761\uFF0C\u5171 {total} \u6761\u3002",
      "detail.commentsUnavailable": "\u65E0\u6CD5\u8BFB\u53D6\u8BC4\u8BBA\u3002",
      "detail.description": "\u63CF\u8FF0",
      "comment.placeholder": "\u5199\u4E0B\u8BC4\u8BBA\u2026",
      "comment.send": "\u53D1\u8868\u8BC4\u8BBA",
      "comment.sending": "\u6B63\u5728\u53D1\u8868\u2026",
      "detail.expand": "\u5C55\u5F00",
      "detail.collapse": "\u6536\u8D77",
      "attachment.chooseFolder": "\u9009\u62E9\u6587\u4EF6\u5939",
      "attachment.folder": "\u4E0B\u8F7D\u5230\uFF1A{name}",
      "attachment.downloadSelected": "\u4E0B\u8F7D\u9009\u4E2D\uFF08{count}\uFF09",
      "attachment.downloading": "\u6B63\u5728\u4E0B\u8F7D {current}/{total}",
      "attachment.downloadingShort": "\u4E0B\u8F7D\u4E2D\uFF5E {percent}%",
      "attachment.folderUnsupported": "\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u9009\u62E9\u6587\u4EF6\u5939\uFF0C\u5C06\u4F7F\u7528\u6D4F\u89C8\u5668\u9ED8\u8BA4\u4E0B\u8F7D\u4F4D\u7F6E\u3002",
      "attachment.downloaded": "\u5DF2\u4E0B\u8F7D {count} \u4E2A\u9644\u4EF6\u3002",
      "attachment.extracted": "\u5DF2\u89E3\u538B {count} \u4E2A\u538B\u7F29\u5305\u3002",
      "attachment.failed": "\u9644\u4EF6\u4E0B\u8F7D\u5931\u8D25\u3002",
      "field.status": "\u72B6\u6001",
      "field.priority": "\u4F18\u5148\u7EA7",
      "field.assignee": "\u7ECF\u529E\u4EBA",
      "field.reporter": "\u62A5\u544A\u4EBA",
      "field.type": "\u7C7B\u578B",
      "field.created": "\u521B\u5EFA\u65E5\u671F",
      "field.resolution": "\u89E3\u51B3\u7ED3\u679C",
      "field.affectsVersions": "\u5F71\u54CD\u7248\u672C",
      "field.fixVersions": "\u4FEE\u590D\u7684\u7248\u672C",
      "field.components": "\u6A21\u5757",
      "field.labels": "\u6807\u7B7E",
      "field.due": "\u5230\u671F\u65E5",
      "field.none": "\u65E0",
      "transition.label": "\u6D41\u8F6C\u72B6\u6001",
      "transition.placeholder": "\u9009\u62E9\u76EE\u6807\u72B6\u6001",
      "transition.submit": "\u6267\u884C\u6D41\u8F6C",
      "transition.submitting": "\u6B63\u5728\u6D41\u8F6C\u2026",
      "transition.empty": "\u5F53\u524D\u6CA1\u6709\u53EF\u7528\u7684\u6D41\u8F6C\u3002",
      "transition.unavailable": "\u65E0\u6CD5\u8BFB\u53D6\u53EF\u7528\u6D41\u8F6C\u3002",
      "notice.commentAdded": "\u8BC4\u8BBA\u5DF2\u53D1\u8868\u3002",
      "notice.transitioned": "\u72B6\u6001\u5DF2\u66F4\u65B0\u3002",
      "error.title": "\u64CD\u4F5C\u5931\u8D25",
      "error.unknown": "\u64CD\u4F5C\u5931\u8D25\u3002",
      "error.host-unreachable": "\u672C\u5730\u5BBF\u4E3B\u6CA1\u6709\u54CD\u5E94\uFF0C\u8BF7\u91CD\u8BD5\u3002",
      "error.not-connected": "\u5C1A\u672A\u8FDE\u63A5 Jira\u3002",
      "error.invalid-credentials": "\u5DF2\u4FDD\u5B58\u7684 PAT \u4E0D\u518D\u88AB\u63A5\u53D7\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199\u3002",
      "error.unauthorized": "PAT \u65E0\u6548\u6216\u5DF2\u8FC7\u671F\uFF0C\u8BF7\u91CD\u65B0\u586B\u5199\u3002",
      "error.forbidden": "\u5F53\u524D\u8D26\u53F7\u6CA1\u6709\u6267\u884C\u8BE5\u64CD\u4F5C\u7684\u6743\u9650\u3002",
      "error.timeout": "\u8BF7\u6C42 Jira \u8D85\u65F6\uFF0C\u8BF7\u91CD\u8BD5\u3002",
      "error.network": "\u65E0\u6CD5\u8FDE\u63A5 Jira\uFF0C\u8BF7\u68C0\u67E5\u5730\u5740\u4E0E\u7F51\u7EDC\u3002",
      "error.credentials-failed": "\u65E0\u6CD5\u5199\u5165 DSH \u51ED\u636E\u5B58\u50A8\u3002",
      "error.too-large": "\u8BF7\u6C42\u5185\u5BB9\u8FC7\u5927\u3002"
    },
    en: {
      "title": "Jira panel",
      "chipTitle": "Jira",
      "loading": "Connecting to Jira\u2026",
      "retry": "Retry",
      "guide.description": "See your assigned issues; open one to comment or transition it.",
      "setup.title": "Connect Jira",
      "setup.hint": "Enter the Jira site and a personal access token (PAT). The token is stored in the DSH credential store on this machine and is sent only to the Jira site you enter.",
      "setup.site": "Jira site",
      "setup.sitePlaceholder": "https://jira.example.com",
      "setup.pat": "Personal access token (PAT)",
      "setup.patPlaceholder": "Paste the PAT",
      "setup.connect": "Save and connect",
      "setup.connecting": "Connecting\u2026",
      "setup.errorSite": "Enter the Jira site address.",
      "setup.errorPat": "Enter the personal access token.",
      "settings": "Connection settings",
      "refresh": "Refresh",
      "back": "Back to the list",
      "filter.label": "JQL or an existing filter",
      "filter.placeholder": "Defaults to your issues; paste a JQL, a filter id, or a filter link",
      "filter.query": "Query",
      "filter.saved": "Filter: {name}",
      "filters.project": "Project",
      "filters.toggle": "Filters",
      "filters.removeFilter": "Clear this filter",
      "filters.findProject": "Find project\u2026",
      "filters.noMatch": "No matching options",
      "filters.clearSearch": "Clear search",
      "filters.issueType": "Type",
      "filters.findIssueType": "Find type\u2026",
      "filters.status": "Status",
      "filters.findStatus": "Find status\u2026",
      "filters.priority": "Priority",
      "filters.findPriority": "Find priority\u2026",
      "filters.assignee": "Assignee",
      "filters.unresolved": "Unresolved only",
      "filters.text": "Contains text",
      "filters.textPlaceholder": "Summary, description, or comments",
      "filters.all": "All",
      "filters.currentUser": "Current user",
      "filters.customUser": "Someone",
      "filters.userPlaceholder": "Jira username",
      "filters.search": "Search",
      "filters.reset": "Reset",
      "filters.advanced": "Advanced JQL",
      "filters.basic": "Simple filters",
      "filters.done": "Done",
      "filters.loadingOptions": "Loading filter options\u2026",
      "filters.optionsFailed": "Filter options failed to load; you can still search.",
      "list.loading": "Reading issues\u2026",
      "list.empty": "No issues match.",
      "list.more": "Load more",
      "list.loadingMore": "Loading\u2026",
      "list.progress": "Showing {loaded} of {total}",
      "list.untitled": "(untitled)",
      "list.unknownStatus": "Unknown status",
      "list.noPriority": "No priority",
      "list.versions": "Affects",
      "list.labels": "Labels",
      "list.reporter": "Reporter",
      "detail.loading": "Reading the issue\u2026",
      "detail.openInJira": "Open in Jira",
      "detail.priorityLabel": "Priority",
      "detail.typeLabel": "Type",
      "detail.attachments": "Attachments ({count})",
      "analyze.current": "Analyze in this session",
      "analyze.new": "New analysis session",
      "analyze.copy": "Copy prompt",
      "analyze.sent": "Sent to this session.",
      "analyze.draft": "Opened a new session with the analysis prompt; press Enter to start.",
      "analyze.copied": "Prompt copied.",
      "analyze.failed": "Could not start the analysis. Try again.",
      "analyze.title": "Analysis setup",
      "analyze.skills": "Extra skills",
      "analyze.skillsNone": "No extra skills",
      "analyze.skillsSearch": "Search skills\u2026",
      "analyze.skillsLoading": "Reading installed skills\u2026",
      "analyze.skillsFailed": "Could not read installed skills.",
      "analyze.source": "Source path",
      "analyze.sourceChoose": "Choose folder",
      "analyze.sourceHint": "Pick a Git repository folder; use + to add more.",
      "analyze.branch": "Branch",
      "analyze.branchPlaceholder": "Choose a source path first",
      "analyze.branchNone": "This repository has no local branches",
      "analyze.branchLoading": "Reading branches\u2026",
      "analyze.branchFailed": "Could not read branches: {message}",
      "analyze.add": "Add a repository",
      "analyze.remove": "Remove this repository",
      "analyze.enabled": "Ready",
      "analyze.disabledHint": "Choose at least one source path and its branch before analyzing; wait while branches load.",
      "analyze.pickerUnavailable": "The folder picker is unavailable in this environment.",
      "analyze.run": "Analyze",
      "analyze.running": "Sending\u2026",
      "detail.comments": "Comments ({count})",
      "detail.commentsTitle": "Comments",
      "detail.commentsEmpty": "No comments yet.",
      "detail.commentsOmitted": "Showing the latest {shown} of {total}.",
      "detail.commentsUnavailable": "The comments could not be read.",
      "detail.description": "Description",
      "comment.placeholder": "Write a comment\u2026",
      "comment.send": "Comment",
      "comment.sending": "Posting\u2026",
      "detail.expand": "Expand",
      "detail.collapse": "Collapse",
      "attachment.chooseFolder": "Choose folder",
      "attachment.folder": "Download to: {name}",
      "attachment.downloadSelected": "Download selected ({count})",
      "attachment.downloading": "Downloading {current}/{total}",
      "attachment.downloadingShort": "Downloading\u2026 {percent}%",
      "attachment.folderUnsupported": "This environment cannot choose a folder; browser downloads will be used.",
      "attachment.downloaded": "Downloaded {count} attachment(s).",
      "attachment.extracted": "Extracted {count} archive(s).",
      "attachment.failed": "Attachment download failed.",
      "field.status": "Status",
      "field.priority": "Priority",
      "field.assignee": "Assignee",
      "field.reporter": "Reporter",
      "field.type": "Type",
      "field.created": "Created date",
      "field.resolution": "Resolution",
      "field.affectsVersions": "Affects versions",
      "field.fixVersions": "Fix versions",
      "field.components": "Components",
      "field.labels": "Labels",
      "field.due": "Due date",
      "field.none": "None",
      "transition.label": "Transition",
      "transition.placeholder": "Choose a target status",
      "transition.submit": "Transition",
      "transition.submitting": "Transitioning\u2026",
      "transition.empty": "No transition is available.",
      "transition.unavailable": "The available transitions could not be read.",
      "notice.commentAdded": "Comment posted.",
      "notice.transitioned": "Status updated.",
      "error.title": "Something went wrong",
      "error.unknown": "Something went wrong.",
      "error.host-unreachable": "The local host did not answer. Try again.",
      "error.not-connected": "Jira is not connected yet.",
      "error.invalid-credentials": "The stored PAT is no longer accepted. Enter it again.",
      "error.unauthorized": "The PAT is invalid or expired. Enter it again.",
      "error.forbidden": "This account is not allowed to do that.",
      "error.timeout": "Jira did not answer in time. Try again.",
      "error.network": "Jira could not be reached. Check the site address and network.",
      "error.credentials-failed": "The DSH credential store refused the write.",
      "error.too-large": "The request is too large."
    }
  };

  // client/i18n.js
  function fill(template, params) {
    if (params === void 0) return template;
    return template.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match);
  }
  function translateOf(t) {
    if (typeof t !== "function") return (key, params) => fill(DICTIONARIES.zh[key] ?? key, params);
    return (key, params) => {
      try {
        const value = t(key, params);
        return typeof value === "string" && value !== "" ? value : fill(DICTIONARIES.zh[key] ?? key, params);
      } catch {
        return fill(DICTIONARIES.zh[key] ?? key, params);
      }
    };
  }
  function describeError(error, t) {
    const code = typeof error?.code === "string" ? error.code : "";
    if (LOCALIZED_ERROR_CODES.has(code)) {
      const localized = t(`error.${code}`);
      if (typeof localized === "string" && localized !== `error.${code}`) return localized;
    }
    if (typeof error?.message === "string" && error.message !== "") return error.message;
    return t("error.unknown");
  }

  // client/styles.js
  var CSS = [
    ".jira-panel{display:flex;flex:1 1 auto;flex-direction:column;box-sizing:border-box;min-height:0;height:100%;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px}",
    ".jira-panel *{box-sizing:border-box}",
    ".jira-header{display:flex;flex:none;align-items:center;gap:6px;padding:8px 10px;border-bottom:0.5px solid var(--dsw-alias-border-l1)}",
    ".jira-header-text{display:flex;flex:1;flex-direction:column;min-width:0}",
    ".jira-header-title{overflow:hidden;font-size:13px;line-height:18px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}",
    ".jira-header-title-row{display:flex;align-items:center;gap:6px;min-width:0}",
    ".jira-header-logo{flex:none;color:var(--dsw-alias-label-primary)}",
    ".jira-icon-button{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}",
    "@media (hover:hover){.jira-icon-button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}",
    ".jira-icon-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}",
    ".jira-icon-button:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}",
    ".jira-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;padding:10px 12px 18px}",
    ".jira-loading{display:flex;align-items:center;gap:8px;padding:16px 4px;color:var(--dsw-alias-label-tertiary);font-size:12px}",
    ".jira-spinner{display:inline-block;flex:none;width:14px;height:14px;box-sizing:border-box;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:jira-spin .9s linear infinite}",
    "@keyframes jira-spin{to{transform:rotate(360deg)}}",
    "@media (prefers-reduced-motion:reduce){.jira-spinner{animation:none}}",
    ".jira-form{display:flex;flex-direction:column;gap:12px}",
    ".jira-form-title{font-size:14px;line-height:20px;font-weight:500}",
    ".jira-label{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
    ".jira-hint{margin:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);overflow-wrap:anywhere}",
    ".jira-setup-hint{font-size:13px;line-height:20px}",
    ".jira-input,.jira-textarea,.jira-select{width:100%;padding:6px 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;outline:none}",
    ".jira-input:focus,.jira-textarea:focus,.jira-select:focus{border-color:var(--dsw-alias-brand-primary)}",
    ".jira-input::placeholder,.jira-textarea::placeholder{color:var(--dsw-alias-label-tertiary)}",
    ".jira-textarea{min-height:64px;resize:vertical;line-height:19px}",
    ".jira-select{appearance:auto;height:30px;padding:0 6px}",
    ".jira-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
    ".jira-button{display:inline-flex;align-items:center;justify-content:center;height:30px;padding:0 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;white-space:nowrap;cursor:pointer}",
    "@media (hover:hover){.jira-button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}",
    ".jira-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}",
    ".jira-button:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}",
    ".jira-button-primary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}",
    ".jira-button-solid{border-color:transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-button-contrast-fill)}",
    "@media (hover:hover){.jira-button-solid:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}}",
    ".jira-notice{display:flex;flex-direction:column;gap:6px;margin:0 0 12px;padding:10px 12px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1)}",
    ".jira-notice-error{border-color:var(--dsw-alias-state-error-primary)}",
    ".jira-notice-title{font-size:12px;line-height:18px;font-weight:500;color:var(--dsw-alias-state-error-primary)}",
    ".jira-notice-text{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere;white-space:pre-wrap}",
    ".jira-success{margin:10px 0 0;font-size:12px;line-height:18px;color:var(--dsw-alias-state-success-primary)}",
    ".jira-empty{padding:28px 8px;color:var(--dsw-alias-label-tertiary);font-size:12px;text-align:center}",
    ".jira-filter{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}",
    ".jira-filter-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".jira-filters{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}",
    ".jira-filter-divider{height:0;margin:0 -12px 10px;border-top:0.5px solid var(--dsw-alias-border-l1)}",
    ".jira-field-wide{grid-column:1/-1}",
    // The filter bar: one wrapping chip flow, so the row re-flows with the
    // sidebar's width instead of stretching a fixed label column.
    ".jira-filter-bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px}",
    ".jira-filter-chip{display:inline-flex;align-items:center;gap:6px;height:28px;max-width:100%;padding:0 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:26px;white-space:nowrap}",
    ".jira-filter-chip:hover{background:var(--dsw-alias-interactive-bg-hover)}",
    ".jira-chip-key{color:var(--dsw-alias-label-tertiary)}",
    ".jira-chip-value{max-width:140px;overflow:hidden;color:var(--dsw-alias-label-primary);text-overflow:ellipsis}",
    ".jira-chip-caret{flex:none;color:var(--dsw-alias-label-tertiary);font-size:9px;line-height:1}",
    ".jira-chip-count{flex:none;min-width:16px;padding:0 4px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-layer-1);font-size:11px;line-height:16px;text-align:center}",
    ".jira-chip-active{border-color:var(--dsw-alias-brand-primary)}",
    ".jira-chip-active .jira-chip-value{color:var(--dsw-alias-brand-primary)}",
    ".jira-chip-remove{flex:none;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:14px;line-height:1;cursor:pointer}",
    ".jira-chip-remove:hover{color:var(--dsw-alias-label-primary)}",
    ".jira-filter-chip-toggle{border-color:var(--dsw-alias-border-l3);cursor:pointer}",
    ".jira-filter-chip-field{position:relative;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:26px;white-space:nowrap}",
    ".jira-filter-chip-field:hover{background:var(--dsw-alias-interactive-bg-hover)}",
    ".jira-chip-trigger{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0;border:0;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}",
    ".jira-chip-native-select{max-width:120px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}",
    ".jira-chip-input-field{width:150px;height:26px;padding:0 4px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}",
    ".jira-filter-chip-check{gap:6px;cursor:pointer}",
    ".jira-chip-check input{width:14px;height:14px;margin:0;accent-color:var(--dsw-alias-brand-primary)}",
    ".jira-filter-text{width:100%;margin:0}",
    ".jira-filter-chip-select{display:inline-flex;align-items:center;gap:6px}",
    ".jira-filter-chip-input{display:inline-flex;align-items:center}",
    ".jira-control{box-sizing:border-box;height:28px;width:100%;margin:0;padding:0 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;line-height:26px}",
    ".jira-control:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}",
    ".jira-ms{position:relative;display:flex}",
    ".jira-ms-button{display:flex;align-items:center;justify-content:space-between;gap:6px;height:28px;padding:0 8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer}",
    "@media (hover:hover){.jira-ms-button:hover{background:var(--dsw-alias-interactive-bg-hover)}}",
    ".jira-control-value{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".jira-control-caret{flex:none;color:var(--dsw-alias-label-tertiary);font-size:9px;line-height:1}",
    ".jira-ms-pop{position:absolute;top:calc(100% + 4px);left:0;z-index:30;display:flex;flex-direction:column;gap:4px;min-width:180px;max-height:260px;padding:8px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 20px rgba(0,0,0,.18)}",
    ".jira-ms-search{position:relative;flex:none;display:flex}",
    ".jira-ms-search .jira-control{padding-right:22px}",
    ".jira-ms-clear{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:22px;height:28px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:14px;line-height:1;cursor:pointer}",
    ".jira-ms-clear:disabled{visibility:hidden;cursor:default}",
    ".jira-ms-options{display:flex;flex-direction:column;gap:2px;overflow:auto;min-height:24px}",
    ".jira-ms-option{display:flex;align-items:center;gap:6px;font-size:12px;line-height:18px;cursor:pointer;white-space:nowrap}",
    ".jira-ms-actions{display:flex;justify-content:space-between;gap:6px;padding-top:4px;border-top:0.5px solid var(--dsw-alias-border-l1)}",
    ".jira-button-small{height:24px;padding:0 8px;font-size:12px}",
    ".jira-link-button{display:inline-flex;align-items:center;text-decoration:none}",
    ".jira-button-quiet{border-color:transparent;color:var(--dsw-alias-label-secondary)}",
    ".jira-filter-actions{display:flex;align-items:center;gap:6px;margin-top:2px}",
    ".jira-list{display:flex;flex-direction:column;gap:0;margin:0 -12px;padding:0;list-style:none}",
    ".jira-row{display:flex;flex-direction:column;gap:4px;width:100%;padding:10px 12px;border:0;border-bottom:0.5px solid var(--dsw-alias-border-l1);border-radius:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
    "@media (hover:hover){.jira-row:hover{background:var(--dsw-alias-interactive-bg-hover)}}",
    ".jira-row:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:-2px}",
    ".jira-row-top{display:flex;align-items:baseline;gap:6px;min-width:0}",
    ".jira-row-key{flex:none;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}",
    ".jira-row-title{flex:1;min-width:0;overflow:hidden;font-size:13px;line-height:20px;text-overflow:ellipsis;white-space:nowrap}",
    ".jira-row-meta{display:flex;align-items:center;gap:6px;min-width:0;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}",
    ".jira-meta-chip{display:inline-flex;align-items:center;flex:none;max-width:132px;padding:0 6px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".jira-meta-chip-priority{color:var(--dsw-alias-label-primary)}",
    ".jira-meta-chip-none{color:var(--dsw-alias-label-tertiary)}",
    ".jira-meta-chip-label{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:transparent}",
    ".jira-meta-reporter{flex:none;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".jira-row-time{flex:none;margin-left:auto;white-space:nowrap}",
    ".jira-filter-chip{display:inline-flex;align-items:center;gap:4px;flex:0 1 auto;min-width:0;max-width:100%;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);white-space:nowrap}",
    ".jira-chip-text{overflow:hidden;text-overflow:ellipsis}",
    ".jira-dot{flex:none;width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary)}",
    ".jira-dot[data-category='new']{background:var(--dsw-alias-state-idle-primary)}",
    ".jira-dot[data-category='indeterminate']{background:var(--dsw-alias-state-warn-primary)}",
    ".jira-dot[data-category='done']{background:var(--dsw-alias-state-success-primary)}",
    ".jira-more{display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between;margin-top:10px}",
    ".jira-detail-head{display:flex;align-items:flex-start;gap:8px;margin:0 -12px 6px;padding:8px 12px;border:0;border-bottom:0.5px solid var(--dsw-alias-border-l1);border-radius:0;background:transparent}",
    ".jira-detail-heading{min-width:0}",
    ".jira-detail-key{font-size:11px;line-height:16px;color:var(--dsw-alias-brand-primary);overflow-wrap:anywhere}",
    ".jira-detail-title{font-size:14px;line-height:20px;font-weight:500;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".jira-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px 14px;margin:0 -12px 10px;padding:10px 12px;border:0;border-bottom:0.5px solid var(--dsw-alias-border-l1);border-radius:0;background:transparent}",
    ".jira-field{display:grid;grid-template-columns:68px minmax(0,1fr);gap:8px;align-items:baseline;min-width:0}",
    ".jira-field-wide{grid-column:1 / -1}",
    ".jira-field-label{font-size:11px;line-height:18px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
    ".jira-field-value{position:relative;font-size:12px;line-height:18px;overflow-wrap:anywhere}",
    ".jira-status-edit{display:flex;align-items:center;gap:6px;min-width:0}",
    ".jira-status-select{flex:0 1 auto;width:auto;max-width:200px;height:26px;min-width:0}",
    ".jira-status-confirm{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-state-success-primary);font:inherit;font-size:14px;line-height:1;cursor:pointer}",
    "@media (hover:hover){.jira-status-confirm:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}",
    ".jira-status-confirm:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}",
    ".jira-pill{display:inline-flex;align-items:center;gap:4px;padding:0 6px;border:0.5px solid currentColor;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2);font-size:11px;line-height:16px;white-space:nowrap}",
    ".jira-pill-dot{flex:none;width:6px;height:6px;border-radius:50%;background:currentColor}",
    ".jira-pill-brand{color:var(--dsw-alias-brand-primary)}",
    ".jira-pill-warn{color:var(--dsw-alias-state-warn-primary)}",
    ".jira-pill-success{color:var(--dsw-alias-state-success-primary)}",
    ".jira-pill-error{color:var(--dsw-alias-state-error-primary)}",
    ".jira-clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
    ".jira-measure{position:absolute;left:0;top:0;width:100%;visibility:hidden;pointer-events:none}",
    ".jira-field-more{margin-left:6px;padding:0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:11px;line-height:16px;cursor:pointer}",
    ".jira-section{margin:0 -12px 14px;padding:10px 12px;border:0;border-bottom:0.5px solid var(--dsw-alias-border-l1);border-radius:0;background:transparent}",
    ".jira-section>h3{margin:0 0 6px;font-size:12px;line-height:18px;font-weight:500;color:var(--dsw-alias-label-secondary)}",
    ".jira-prose{margin:0;font-size:12px;line-height:19px;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".jira-rich{white-space:normal}",
    ".jira-rich p{margin:0 0 8px}",
    ".jira-rich p:last-child{margin-bottom:0}",
    ".jira-rich ul,.jira-rich ol{margin:0 0 8px;padding-left:20px}",
    ".jira-rich blockquote{margin:0 0 8px;padding-left:10px;border-left:2px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}",
    ".jira-rich code{font-family:monospace;padding:0 3px;border-radius:3px;background:var(--dsw-alias-bg-layer-2)}",
    ".jira-rich pre{overflow:auto;padding:8px;border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-2)}",
    ".jira-rich table{border-collapse:collapse;margin:0 0 8px}",
    ".jira-rich th,.jira-rich td{padding:4px 6px;border:0.5px solid var(--dsw-alias-border-l2);font-size:12px}",
    ".jira-attachments{display:flex;flex-direction:column;gap:8px}",
    ".jira-detail-actions{position:relative;margin-left:auto;display:flex;gap:6px}",
    ".jira-menu{position:absolute;right:0;top:calc(100% + 4px);z-index:30;display:flex;flex-direction:column;min-width:160px;padding:4px;border:0.5px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-1);box-shadow:0 6px 20px rgba(0,0,0,.18)}",
    ".jira-menu-item{padding:6px 8px;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}",
    "@media (hover:hover){.jira-menu-item:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}",
    ".jira-menu-item:disabled{color:var(--dsw-alias-label-tertiary);cursor:default}",
    ".jira-attachment{display:flex;flex-wrap:wrap;align-items:center;gap:6px}",
    ".jira-attachment-preview{display:block;max-width:100%}",
    ".jira-attachment-preview img{display:block;max-width:100%;max-height:180px;border-radius:var(--dsw-radius-md)}",
    ".jira-attachment-link{color:var(--dsw-alias-brand-primary);font-size:12px;overflow-wrap:anywhere}",
    ".jira-attachment-size{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
    ".jira-attachment-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}",
    ".jira-attachment-check{display:flex;align-items:center;flex:none}",
    ".jira-attachment-date{margin-left:auto;font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
    ".jira-download-button{position:relative;overflow:hidden}",
    ".jira-download-fill{position:absolute;left:0;top:0;bottom:0;background:var(--dsw-alias-brand-primary);opacity:0.14;pointer-events:none;transition:width 0.15s linear}",
    ".jira-download-label{position:relative}",
    ".jira-comment{padding:8px 0;border-top:0.5px solid var(--dsw-alias-border-l1)}",
    ".jira-comment:first-child{border-top:0}",
    ".jira-comment-meta{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:2px;font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary)}",
    ".jira-comment-author{color:var(--dsw-alias-label-secondary)}",
    ".jira-composer{display:flex;flex-direction:column;gap:6px;margin-top:8px}",
    ".jira-transition{display:flex;flex-direction:column;gap:8px}",
    ".jira-chip-glyph{flex:none;color:var(--dsw-alias-label-primary)}",
    ".jira-header-button{display:inline-flex;align-items:center;gap:4px;height:24px;padding:0 6px;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}",
    "@media (hover:hover){.jira-header-button:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}}",
    ".jira-header-button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}",
    "@media (max-width:420px){.jira-fields{grid-template-columns:minmax(0,1fr)}}",
    // Jira-like surface: distinct page background, elevated rows and a clear type scale.
    ".jira-header{padding:6px 14px;background:var(--dsw-alias-bg-layer-1)}",
    ".jira-header-title{font-size:14px;line-height:20px;font-weight:600}",
    ".jira-panel{position:relative}",
    ".jira-scroll{padding:12px 14px 18px;background:var(--dsw-alias-bg-base)}",
    ".jira-filter-divider{margin-left:-14px;margin-right:-14px}",
    ".jira-list{gap:0;margin-left:-14px;margin-right:-14px}",
    ".jira-row{padding:10px 14px}",
    ".jira-row-top{gap:8px}",
    ".jira-row-key{font-weight:600;color:var(--dsw-alias-brand-primary)}",
    ".jira-row-title{font-weight:500}",
    ".jira-row-meta{gap:8px;margin-top:2px}",
    ".jira-detail-head{margin-left:-14px;margin-right:-14px;margin-bottom:12px;padding:10px 14px}",
    ".jira-detail-eyebrow{display:flex;align-items:center;gap:8px;margin-bottom:4px}",
    ".jira-detail-key{font-size:12px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-brand-primary)}",
    ".jira-detail-scope{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
    ".jira-detail-title{font-size:14px;line-height:20px;font-weight:500}",
    ".jira-detail-link{margin-left:auto;font-size:11px;color:var(--dsw-alias-brand-primary);text-decoration:none}",
    "@media (hover:hover){.jira-detail-link:hover{text-decoration:underline}}",
    ".jira-fields{margin-left:-14px;margin-right:-14px;margin-bottom:12px;padding:10px 14px}",
    ".jira-section{margin-left:-14px;margin-right:-14px;margin-top:0;margin-bottom:16px;padding:10px 14px}",
    ".jira-section>h3{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}",
    ".jira-comment{padding:10px 0;border-top:0.5px solid var(--dsw-alias-border-l1)}",
    ".jira-source{display:flex;flex-direction:column;gap:4px;margin-bottom:6px}",
    ".jira-source-row{display:grid;grid-template-columns:20px 68px minmax(0,1fr) 32px 132px auto;gap:8px;align-items:center}",
    ".jira-source-index{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-layer-1);font-size:11px}",
    ".jira-source-label{font-size:12px;line-height:28px;color:var(--dsw-alias-label-tertiary);white-space:nowrap}",
    ".jira-source-remove{width:22px;height:22px;font-size:16px}",
    ".jira-source-button{height:28px;padding:0 8px;text-align:left;cursor:pointer}",
    ".jira-source-branch{height:28px}",
    ".jira-source-loading{font-size:12px;line-height:28px}",
    ".jira-source-error{margin:0 0 0 96px;color:var(--dsw-alias-state-error-primary)}",
    ".jira-analyze-add{align-self:flex-start;margin:2px 0 12px 96px;padding:0;border:0;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12px;line-height:18px;cursor:pointer}",
    "@media (hover:hover){.jira-analyze-add:hover{text-decoration:underline}}",
    ".jira-analyze-footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".jira-analyze-skill{display:flex;align-items:center;min-width:0;margin-right:auto}",
    ".jira-analyze-skill .jira-ms{grid-template-columns:auto 172px;gap:8px;align-items:center}",
    ".jira-analyze-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin-left:auto;padding-top:0;border-top:0}",
    ".jira-analyze-actions .jira-menu-item{border:0.5px solid var(--dsw-alias-border-l1)}"
  ].join("\n");

  // client/icons.js
  function makeIcons(ui) {
    const h = ui.h;
    function JiraGlyph({ size = 16, className }) {
      return h(
        "svg",
        {
          width: (size * 124 / 48).toFixed(2),
          height: size,
          viewBox: "0 0 124 48",
          fill: "none",
          className,
          role: "img",
          "aria-label": "Jira"
        },
        h("path", { key: 0, d: "M106.535 26.5C106.535 32.02 108.743 34.78 112.837 34.78C116.379 34.78 119.553 32.526 119.553 27.42V25.58C119.553 20.474 116.655 18.22 113.297 18.22C108.835 18.22 106.535 21.164 106.535 26.5ZM119.553 38V33.86C118.081 36.896 115.321 38.46 111.779 38.46C105.661 38.46 102.579 33.262 102.579 26.5C102.579 20.014 105.799 14.54 112.239 14.54C115.597 14.54 118.173 16.058 119.553 19.048V15H123.509V38H119.553Z", fill: "currentColor" }),
        h("path", { key: 1, d: "M92.8638 24.4301V38.0001H88.9998V15.0001H92.8638V19.0481C94.1978 16.3341 96.4978 14.4021 101.006 14.6781V18.5421C95.9458 18.0361 92.8638 19.5541 92.8638 24.4301Z", fill: "currentColor" }),
        h("path", { key: 2, d: "M78.3359 8.92797C78.3359 7.17997 79.4859 6.16797 81.0959 6.16797C82.7059 6.16797 83.8559 7.17997 83.8559 8.92797C83.8559 10.676 82.7059 11.688 81.0959 11.688C79.4859 11.688 78.3359 10.676 78.3359 8.92797ZM79.0719 38V15H83.0279V38H79.0719Z", fill: "currentColor" }),
        h("path", { key: 3, d: "M69.43 29.0758V7.77783H73.57V28.7998C73.57 34.3658 71.132 38.1838 65.428 38.1838C63.266 38.1838 61.61 37.8158 60.46 37.4018V33.3998C61.702 33.9058 63.22 34.1818 64.738 34.1818C68.234 34.1818 69.43 32.0658 69.43 29.0758Z", fill: "currentColor" }),
        h("path", { key: 4, d: "M0 12C0 5.37258 5.37258 0 12 0H36C42.6274 0 48 5.37258 48 12V36C48 42.6274 42.6274 48 36 48H12C5.37258 48 0 42.6274 0 36V12Z", fill: "#1868DB" }),
        h("path", { key: 5, d: "M17.9475 31.0469H15.2429C11.1638 31.0469 8.23755 28.5484 8.23755 24.8899H22.7804C23.5341 24.8899 24.0218 25.4252 24.0218 26.1837V40.8178C20.3861 40.8178 17.9475 37.8731 17.9475 33.7684V31.0469ZM25.1303 23.7745H22.4257C18.3466 23.7745 15.4203 21.3206 15.4203 17.6621H29.9631C30.7168 17.6621 31.2489 18.1528 31.2489 18.9113V33.5454C27.6132 33.5454 25.1303 30.6007 25.1303 26.496V23.7745ZM32.3573 16.5467H29.6527C25.5736 16.5467 22.6473 14.0482 22.6473 10.3896H37.1902C37.9439 10.3896 38.4316 10.925 38.4316 11.6389V26.273C34.7959 26.273 32.3573 23.3283 32.3573 19.2236V16.5467Z", fill: "#FFFFFF" })
      );
    }
    function JiraMark({ size = 16, className }) {
      return h(
        "svg",
        {
          width: size,
          height: size,
          viewBox: "0 0 48 48",
          fill: "none",
          className,
          role: "img",
          "aria-label": "Jira"
        },
        h("path", { key: 0, d: "M0 12C0 5.37258 5.37258 0 12 0H36C42.6274 0 48 5.37258 48 12V36C48 42.6274 42.6274 48 36 48H12C5.37258 48 0 42.6274 0 36V12Z", fill: "#1868DB" }),
        h("path", { key: 1, d: "M17.9475 31.0469H15.2429C11.1638 31.0469 8.23755 28.5484 8.23755 24.8899H22.7804C23.5341 24.8899 24.0218 25.4252 24.0218 26.1837V40.8178C20.3861 40.8178 17.9475 37.8731 17.9475 33.7684V31.0469ZM25.1303 23.7745H22.4257C18.3466 23.7745 15.4203 21.3206 15.4203 17.6621H29.9631C30.7168 17.6621 31.2489 18.1528 31.2489 18.9113V33.5454C27.6132 33.5454 25.1303 30.6007 25.1303 26.496V23.7745ZM32.3573 16.5467H29.6527C25.5736 16.5467 22.6473 14.0482 22.6473 10.3896H37.1902C37.9439 10.3896 38.4316 10.925 38.4316 11.6389V26.273C34.7959 26.273 32.3573 23.3283 32.3573 19.2236V16.5467Z", fill: "#FFFFFF" })
      );
    }
    return { JiraGlyph, JiraMark };
  }

  // client/host.js
  async function callHost(op, args, signal) {
    let response;
    try {
      response = await fetch(RPC_PATH, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args === void 0 ? { op } : { op, ...args }),
        credentials: "same-origin",
        cache: "no-store",
        signal
      });
    } catch (error) {
      if (error !== null && typeof error === "object" && error.name === "AbortError") throw error;
      const failure = new Error("The local host did not answer.");
      failure.code = "host-unreachable";
      throw failure;
    }
    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
    if (payload === null || typeof payload !== "object") {
      const failure = new Error(`The local host answered HTTP ${response.status} without data.`);
      failure.code = response.status === 401 || response.status === 403 ? "forbidden" : "host-unreachable";
      throw failure;
    }
    if (payload.ok !== true) {
      const failure = new Error(typeof payload.error?.message === "string" ? payload.error.message : "The request failed.");
      failure.code = typeof payload.error?.code === "string" ? payload.error.code : "jira-failed";
      failure.details = payload.error?.details;
      throw failure;
    }
    return payload.value;
  }
  function isAbort(error) {
    return error !== null && typeof error === "object" && (error.name === "AbortError" || error.code === "cancelled");
  }

  // client/format.js
  function localeTag(localeId) {
    return String(localeId ?? "en").toLowerCase().startsWith("zh") ? "zh-CN" : "en";
  }
  var dateFormatters = /* @__PURE__ */ new Map();
  function formatDateTime(iso, localeId) {
    if (typeof iso !== "string" || iso === "") return "";
    const millis = Date.parse(iso);
    if (!Number.isFinite(millis)) return iso;
    const tag = localeTag(localeId);
    let formatter = dateFormatters.get(tag);
    if (formatter === void 0) {
      try {
        formatter = new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeStyle: "short" });
      } catch {
        return new Date(millis).toLocaleString();
      }
      dateFormatters.set(tag, formatter);
    }
    return formatter.format(new Date(millis));
  }
  var relativeFormatters = /* @__PURE__ */ new Map();
  function formatRelative(iso, localeId) {
    if (typeof iso !== "string" || iso === "") return "";
    const millis = Date.parse(iso);
    if (!Number.isFinite(millis)) return iso;
    const diff = millis - Date.now();
    const absolute = Math.abs(diff);
    const tag = localeTag(localeId);
    let formatter = relativeFormatters.get(tag);
    if (formatter === void 0) {
      try {
        formatter = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
      } catch {
        formatter = null;
      }
      if (formatter !== null) relativeFormatters.set(tag, formatter);
    }
    if (formatter !== null) {
      if (absolute < 6e4) return formatter.format(Math.round(diff / 1e3), "second");
      if (absolute < 36e5) return formatter.format(Math.round(diff / 6e4), "minute");
      if (absolute < 864e5) return formatter.format(Math.round(diff / 36e5), "hour");
      if (absolute < 2592e6) return formatter.format(Math.round(diff / 864e5), "day");
    }
    return formatDateTime(iso, localeId);
  }
  function formatBytes(size) {
    if (!Number.isFinite(size) || size <= 0) return "";
    const units = ["B", "KB", "MB", "GB"];
    let value = size;
    let unit = 0;
    while (value >= 1024 && unit < units.length - 1) {
      value /= 1024;
      unit += 1;
    }
    return `${value >= 10 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
  }
  function truncateText(value, limit) {
    const text = typeof value === "string" ? value.trim() : "";
    return text.length <= limit ? text : `${text.slice(0, limit)}\u2026`;
  }

  // client/sanitize.js
  function attachmentProxyUrl(id, name, download) {
    const query = new URLSearchParams({ id: String(id), name: name || "attachment" });
    if (download) query.set("download", "1");
    return `${ATTACHMENT_PATH}?${query.toString()}`;
  }
  var ALLOWED_TAGS = /* @__PURE__ */ new Set([
    "A",
    "B",
    "BLOCKQUOTE",
    "BR",
    "CODE",
    "DEL",
    "DIV",
    "EM",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "HR",
    "I",
    "IMG",
    "LI",
    "OL",
    "P",
    "PRE",
    "S",
    "SPAN",
    "STRONG",
    "TABLE",
    "TBODY",
    "TD",
    "TH",
    "THEAD",
    "TR",
    "U",
    "UL"
  ]);
  var SAFE_URL = /^(https?:|mailto:|\/)/i;
  function proxiedUrl(raw, siteUrl) {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (value === "") return "";
    const secure = /\/secure\/attachment\/(\d+)(?:\/([^?#]*))?/.exec(value);
    if (secure !== null) {
      let name = "attachment";
      try {
        name = decodeURIComponent(secure[2] ?? "attachment");
      } catch {
        name = "attachment";
      }
      return attachmentProxyUrl(secure[1], name, false);
    }
    const rest = /\/rest\/api\/2\/attachment\/content\/(\d+)/.exec(value);
    if (rest !== null) return attachmentProxyUrl(rest[1], "attachment", false);
    if (!SAFE_URL.test(value)) return "";
    return value.startsWith("/") && typeof siteUrl === "string" && siteUrl !== "" ? `${siteUrl}${value}` : value;
  }
  var sanitizedCache = /* @__PURE__ */ new Map();
  var SANITIZE_CACHE_LIMIT = 200;
  function sanitizeHtml(html, siteUrl, ui) {
    if (typeof html !== "string" || html.trim() === "") return null;
    const cacheKey = `${siteUrl ?? ""}\0${html}`;
    const cached = sanitizedCache.get(cacheKey);
    if (cached !== void 0) return cached;
    if (typeof window === "undefined" || typeof window.DOMParser !== "function") return null;
    let body;
    try {
      body = new window.DOMParser().parseFromString(html, "text/html").body;
    } catch {
      return null;
    }
    if (body === null) return null;
    const { h, React } = ui;
    let key = 0;
    const convert = (node) => {
      if (node.nodeType === 3) return node.nodeValue;
      if (node.nodeType !== 1) return null;
      const tag = node.tagName.toUpperCase();
      if (tag === "SCRIPT" || tag === "STYLE") return null;
      if (!ALLOWED_TAGS.has(tag)) {
        const children2 = [];
        node.childNodes.forEach((child) => {
          const value = convert(child);
          if (value !== null) children2.push(value);
        });
        return children2.length === 0 ? null : h(React.Fragment, { key: `f-${key++}` }, ...children2);
      }
      const props = { key: `n-${key++}` };
      node.getAttributeNames().forEach((name) => {
        const attr = name.toLowerCase();
        const value = node.getAttribute(name);
        if (value === null) return;
        if (attr === "href") {
          const link = value.trim();
          if (SAFE_URL.test(link)) {
            props.href = link.startsWith("/") && typeof siteUrl === "string" && siteUrl !== "" ? `${siteUrl}${link}` : link;
          }
        } else if (attr === "src") {
          const source = proxiedUrl(value, siteUrl);
          if (source !== "") props.src = source;
        } else if (attr === "alt" || attr === "title" || attr === "colspan" || attr === "rowspan" || attr === "width" || attr === "height") {
          props[attr] = value;
        } else if (attr === "style") {
          const color = /(?:^|;)\s*color\s*:\s*([^;]+)/i.exec(value);
          if (color !== null) props.style = { color: color[1].trim() };
        }
      });
      if (tag === "A" && props.href !== void 0) {
        props.target = "_blank";
        props.rel = "noreferrer noopener";
      }
      if (tag === "IMG") {
        if (props.src === void 0) return null;
        props.loading = "lazy";
        props.style = { maxWidth: "100%", height: "auto", borderRadius: "4px" };
      }
      const children = [];
      node.childNodes.forEach((child) => {
        const value = convert(child);
        if (value !== null) children.push(value);
      });
      return h(tag.toLowerCase(), props, ...children);
    };
    const out = [];
    body.childNodes.forEach((node) => {
      const value = convert(node);
      if (value !== null) out.push(value);
    });
    if (out.length === 0) return null;
    if (sanitizedCache.size >= SANITIZE_CACHE_LIMIT) sanitizedCache.clear();
    sanitizedCache.set(cacheKey, out);
    return out;
  }

  // client/unzip.js
  var ARCHIVE_EXTENSIONS = [".zip", ".tar", ".tar.gz", ".tgz"];
  var decoder = new TextDecoder();
  function decodeField(bytes, start, length) {
    return decoder.decode(bytes.subarray(start, start + length));
  }
  function isArchiveName(name) {
    const lower = name.toLowerCase();
    return ARCHIVE_EXTENSIONS.some((extension) => lower.endsWith(extension));
  }
  function safeSegments(name) {
    const parts = name.replaceAll("\\", "/").split("/").filter((part) => part !== "" && part !== ".");
    if (parts.includes("..")) throw new Error(`unsafe path: ${name}`);
    return parts;
  }
  async function parentHandleOf(dirHandle, segments) {
    let handle = dirHandle;
    for (const segment of segments.slice(0, -1)) {
      handle = await handle.getDirectoryHandle(segment, { create: true });
    }
    return handle;
  }
  async function writeEntry(dirHandle, name, method, data) {
    const segments = safeSegments(name);
    if (segments.length === 0) return;
    const parent = await parentHandleOf(dirHandle, segments);
    const fileHandle = await parent.getFileHandle(segments[segments.length - 1], { create: true });
    const stream = method === 0 ? new Blob([data]).stream() : new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    const writable = await fileHandle.createWritable();
    await writable.write(await new Response(stream).blob());
    await writable.close();
  }
  async function extractZip(buffer, dirHandle) {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65536); i -= 1) {
      if (view.getUint32(i, true) === 101010256) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("not a zip");
    const entryCount = view.getUint16(eocd + 10, true);
    let offset = view.getUint32(eocd + 16, true);
    for (let n = 0; n < entryCount; n += 1) {
      if (view.getUint32(offset, true) !== 33639248) throw new Error("bad central directory");
      const method = view.getUint16(offset + 10, true);
      const compressedSize = view.getUint32(offset + 20, true);
      const nameLength = view.getUint16(offset + 28, true);
      const extraLength = view.getUint16(offset + 30, true);
      const localOffset = view.getUint32(offset + 42, true);
      const name = decodeField(bytes, offset + 46, nameLength);
      offset += 46 + nameLength + extraLength;
      if (name.endsWith("/")) continue;
      if (method !== 0 && method !== 8) throw new Error(`unsupported zip method ${method}: ${name}`);
      if (view.getUint32(localOffset, true) !== 67324752) throw new Error("bad local header");
      const dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true) + view.getUint16(localOffset + 28, true);
      await writeEntry(dirHandle, name, method, bytes.subarray(dataStart, dataStart + compressedSize));
    }
  }
  async function extractTar(buffer, dirHandle, gunzip) {
    let bytes = new Uint8Array(buffer);
    if (gunzip === true) {
      bytes = new Uint8Array(await new Response(
        new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"))
      ).arrayBuffer());
    }
    let offset = 0;
    while (offset + 512 <= bytes.length) {
      const name = decodeField(bytes, offset, 100).replace(/\0.*$/, "");
      if (name === "") break;
      const size = Number.parseInt(decodeField(bytes, offset + 124, 12).replace(/\0.*$/, "").trim() || "0", 8);
      if (!Number.isFinite(size)) throw new Error(`bad tar size: ${name}`);
      const type = String.fromCharCode(bytes[offset + 156]);
      if ((type === "0" || type === "\0") && size > 0) {
        await writeEntry(dirHandle, name, 0, bytes.subarray(offset + 512, offset + 512 + size));
      }
      offset += 512 + size + (512 - size % 512) % 512;
    }
  }
  async function extractArchivesInPlace(dirHandle) {
    let count = 0;
    for await (const entry of dirHandle.values()) {
      if (entry.kind !== "file" || !isArchiveName(entry.name)) continue;
      try {
        const lower = entry.name.toLowerCase();
        const file = await entry.getFile();
        if (lower.endsWith(".zip")) await extractZip(await file.arrayBuffer(), dirHandle);
        else await extractTar(await file.arrayBuffer(), dirHandle, lower.endsWith(".gz") || lower.endsWith(".tgz"));
        await dirHandle.removeEntry(entry.name);
        count += 1;
      } catch (error) {
        console.warn("dsh-jira-board: archive extraction failed", entry.name, error);
      }
    }
    return count;
  }

  // client/components.js
  function makeComponents(ui) {
    const { h, React } = ui;
    let activeSelect = null;
    function Field({ label, children, className }) {
      return h(
        "div",
        { className: className === void 0 ? "jira-field" : `jira-field ${className}` },
        h("span", { className: "jira-field-label" }, label),
        h("div", { className: "jira-field-value" }, children)
      );
    }
    function StatusChipImpl({ status, fallback }) {
      const name = typeof status?.name === "string" && status.name !== "" ? status.name : fallback;
      const category = typeof status?.category === "string" ? status.category : "";
      return h(
        "span",
        { className: "jira-chip", title: name },
        h("span", { className: "jira-dot", "data-category": category }),
        h("span", { className: "jira-chip-text" }, name)
      );
    }
    const StatusChip = React.memo(StatusChipImpl);
    function Failure({ error, t, onRetry }) {
      return h(
        "div",
        { className: "jira-notice jira-notice-error", role: "alert" },
        h("div", { className: "jira-notice-title" }, t("error.title")),
        h("div", { className: "jira-notice-text" }, describeError(error, t)),
        typeof onRetry === "function" ? h(
          "div",
          { className: "jira-actions" },
          h("button", { type: "button", className: "jira-button", onClick: onRetry }, t("retry"))
        ) : null
      );
    }
    function Loading({ label }) {
      return h(
        "div",
        { className: "jira-loading", role: "status" },
        h("span", { className: "jira-spinner", "aria-hidden": true }),
        h("span", null, label)
      );
    }
    function MultiSelect({ label, options, selected, allLabel, doneLabel, onChange, searchPlaceholder, clearLabel, noMatchLabel, variant = "field" }) {
      const valueOf = (option) => typeof option === "string" ? option : option.value;
      const labelOf = (option) => typeof option === "string" ? option : option.label;
      const [open, setOpen] = React.useState(false);
      const [term, setTerm] = React.useState("");
      const input = React.useRef(null);
      React.useEffect(() => {
        if (open && searchPlaceholder) input.current?.focus();
      }, [open, searchPlaceholder]);
      const selectId = React.useRef(null);
      if (selectId.current === null) selectId.current = /* @__PURE__ */ Symbol("jira-multi-select");
      const close = () => {
        setOpen(false);
        setTerm("");
        if (activeSelect?.id === selectId.current) activeSelect = null;
      };
      const show = () => {
        if (activeSelect !== null && activeSelect.id !== selectId.current) activeSelect.close();
        activeSelect = { id: selectId.current, close };
        setOpen(true);
      };
      React.useEffect(() => () => {
        if (activeSelect?.id === selectId.current) activeSelect = null;
      }, []);
      const needle = term.trim().toLowerCase();
      const visible = needle === "" ? options : options.filter((option) => labelOf(option).toLowerCase().includes(needle));
      const labels = new Map(options.map((option) => [valueOf(option), labelOf(option)]));
      const shown = selected.map((value) => labels.get(value) ?? value);
      const summary = shown.length === 0 ? allLabel : shown.length === 1 ? shown[0] : `${shown[0]} +${shown.length - 1}`;
      const isChip = variant === "chip";
      const trigger = h(
        "button",
        {
          type: "button",
          className: isChip ? "jira-chip-trigger" : "jira-control jira-ms-button",
          "aria-expanded": open,
          title: shown.join(", "),
          onClick: () => open ? close() : show()
        },
        isChip ? h("span", { className: "jira-chip-key" }, label) : null,
        h("span", { className: isChip ? "jira-chip-value" : "jira-control-value" }, summary),
        h("span", { className: isChip ? "jira-chip-caret" : "jira-control-caret", "aria-hidden": true }, "\u25BE")
      );
      return h(
        "div",
        { className: isChip ? "jira-filter-chip-field jira-ms" : "jira-field jira-ms" },
        isChip ? null : h("span", { className: "jira-field-label" }, label),
        trigger,
        open ? h(
          "div",
          { className: "jira-ms-pop", role: "group", "aria-label": label },
          searchPlaceholder ? h(
            "div",
            { className: "jira-ms-search" },
            h("input", {
              className: "jira-control",
              type: "text",
              value: term,
              spellCheck: false,
              ref: input,
              placeholder: searchPlaceholder,
              "aria-label": searchPlaceholder,
              onChange: (event) => setTerm(event.target.value)
            }),
            h("button", {
              type: "button",
              className: "jira-ms-clear",
              disabled: term === "",
              "aria-label": clearLabel || "Clear search",
              onClick: () => {
                setTerm("");
                input.current?.focus();
              }
            }, "\xD7")
          ) : null,
          h(
            "div",
            { className: "jira-ms-options" },
            visible.length === 0 ? h("span", { className: "jira-hint" }, needle === "" ? allLabel : noMatchLabel) : visible.map((option) => {
              const value = valueOf(option);
              return h(
                "label",
                { key: value, className: "jira-ms-option" },
                h("input", {
                  type: "checkbox",
                  checked: selected.includes(value),
                  onChange: (event) => onChange(event.target.checked ? selected.concat(value) : selected.filter((item) => item !== value))
                }),
                labelOf(option)
              );
            })
          ),
          h(
            "div",
            { className: "jira-ms-actions" },
            h("button", { type: "button", className: "jira-button jira-button-small", onClick: () => onChange([]) }, allLabel),
            h("button", { type: "button", className: "jira-button jira-button-small jira-button-primary", onClick: close }, doneLabel)
          )
        ) : null
      );
    }
    return { Field, StatusChip, Failure, Loading, MultiSelect };
  }

  // client/panel.js
  function useLocaleId(ctx, React) {
    const [, force] = React.useReducer((revision) => revision + 1, 0);
    React.useEffect(() => {
      if (typeof ctx.locale?.subscribe !== "function") return void 0;
      return ctx.locale.subscribe(() => force());
    }, []);
    try {
      return ctx.locale?.getLocale?.().active ?? "en";
    } catch {
      return "en";
    }
  }
  function createJiraPanel(ctx, ui) {
    const { h, React } = ui;
    const { JiraGlyph } = makeIcons(ui);
    const { Field, StatusChip, Failure, Loading, MultiSelect } = makeComponents(ui);
    function ClampedValue({ text, expanded, onToggle, expandLabel, collapseLabel }) {
      const measureRef = React.useRef(null);
      const [overflowing, setOverflowing] = React.useState(false);
      React.useLayoutEffect(() => {
        setOverflowing(false);
        const node = measureRef.current;
        if (node === null) return void 0;
        const measure = () => setOverflowing(node.scrollHeight > node.clientHeight + 1);
        measure();
        if (typeof ResizeObserver === "function") {
          const observer = new ResizeObserver(measure);
          observer.observe(node);
          return () => observer.disconnect();
        }
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
      }, [text]);
      return h(
        React.Fragment,
        null,
        h("span", { className: expanded === true ? void 0 : "jira-clamp" }, text),
        h("span", { ref: measureRef, className: "jira-clamp jira-measure", "aria-hidden": true }, text),
        overflowing === true ? h("button", {
          type: "button",
          className: "jira-field-more",
          "aria-expanded": expanded === true,
          onClick: () => onToggle()
        }, expanded === true ? collapseLabel : expandLabel) : null
      );
    }
    return function JiraPanel({ useTabInfo, t, sessionId }) {
      const info = typeof useTabInfo === "function" ? useTabInfo() : void 0;
      const signal = info?.tab?.signal;
      const tabActions = info?.tab?.actions;
      const localeId = useLocaleId(ctx, React);
      const translate = translateOf(t);
      const [phase, setPhase] = React.useState("opening");
      const [bootError, setBootError] = React.useState(null);
      const [bootAttempt, setBootAttempt] = React.useState(0);
      const [connection, setConnection] = React.useState(null);
      const [setupSite, setSetupSite] = React.useState(DEFAULT_SITE);
      const [setupPat, setSetupPat] = React.useState("");
      const [setupBusy, setSetupBusy] = React.useState(false);
      const [setupError, setSetupError] = React.useState(null);
      const [query, setQuery] = React.useState("");
      const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
      const [meta, setMeta] = React.useState(null);
      const [metaError, setMetaError] = React.useState(null);
      const [advanced, setAdvanced] = React.useState(false);
      const [filtersOpen, setFiltersOpen] = React.useState(false);
      const [sources, setSources] = React.useState([{ id: 1, path: "", branch: "", branches: [], error: null, loading: false }]);
      const [analyzeBusy, setAnalyzeBusy] = React.useState(false);
      const [skillOptions, setSkillOptions] = React.useState([]);
      const [selectedSkills, setSelectedSkills] = React.useState([]);
      const [skillLoading, setSkillLoading] = React.useState(false);
      const [skillError, setSkillError] = React.useState(null);
      const sourceId = React.useRef(1);
      function blankSource() {
        sourceId.current += 1;
        return { id: sourceId.current, path: "", branch: "", branches: [], error: null, loading: false };
      }
      const [list, setList] = React.useState(null);
      const [listError, setListError] = React.useState(null);
      const [listLoading, setListLoading] = React.useState(null);
      const [screen, setScreen] = React.useState("list");
      const [issueKey, setIssueKey] = React.useState(null);
      const [detail, setDetail] = React.useState(null);
      const [detailError, setDetailError] = React.useState(null);
      const [detailLoading, setDetailLoading] = React.useState(false);
      const [commentText, setCommentText] = React.useState("");
      const [commentBusy, setCommentBusy] = React.useState(false);
      const [transitionId, setTransitionId] = React.useState("");
      const [transitionBusy, setTransitionBusy] = React.useState(false);
      const [expandedFields, setExpandedFields] = React.useState([]);
      const [selectedAttachments, setSelectedAttachments] = React.useState([]);
      const [attachmentDir, setAttachmentDir] = React.useState(null);
      const [attachmentDirName, setAttachmentDirName] = React.useState("");
      const [attachmentBusy, setAttachmentBusy] = React.useState(false);
      const [attachmentProgress, setAttachmentProgress] = React.useState(null);
      const [attachmentError, setAttachmentError] = React.useState(null);
      const [actionError, setActionError] = React.useState(null);
      const [notice, setNotice] = React.useState(null);
      const listGeneration = React.useRef(0);
      const detailGeneration = React.useRef(0);
      const searchTerm = React.useRef("");
      const siteRef = React.useRef(DEFAULT_SITE);
      React.useEffect(() => {
        if (screen !== "issue" || sessionId === void 0) return void 0;
        if (typeof ctx.remote?.skills?.list !== "function") {
          setSkillError({ code: "skills", message: translate("analyze.skillsFailed") });
          return void 0;
        }
        let cancelled = false;
        const controller = new AbortController();
        setSkillLoading(true);
        setSkillError(null);
        (async () => {
          try {
            const result = await ctx.remote.skills.list({ sessionId }, controller.signal);
            if (result?.ok !== true) throw new Error(result?.error?.message ?? translate("analyze.skillsFailed"));
            const skills = Array.isArray(result.value?.skills) ? result.value.skills : [];
            const names = skills.map((skill) => skill?.name).filter((name) => typeof name === "string" && name !== "" && name !== ANALYSIS_SKILL);
            if (cancelled) return;
            setSkillOptions(names.map((name) => ({ value: name, label: name })));
            setSelectedSkills((current) => current.filter((name) => names.includes(name)));
          } catch (error) {
            if (!cancelled && !isAbort(error)) setSkillError({ code: "skills", message: translate("analyze.skillsFailed") });
          } finally {
            if (!cancelled) setSkillLoading(false);
          }
        })();
        return () => {
          cancelled = true;
          controller.abort();
        };
      }, [sessionId, screen]);
      async function loadPage(args, mode, ctrlSignal) {
        const generation = ++listGeneration.current;
        setListLoading(mode);
        setListError(null);
        try {
          const value = await callHost("search", args, ctrlSignal ?? signal);
          if (generation !== listGeneration.current) return;
          if (typeof args.query === "string" && mode === "replace") searchTerm.current = args.query;
          const issues = Array.isArray(value?.issues) ? value.issues : [];
          const total = typeof value?.total === "number" ? value.total : issues.length;
          setList((current) => {
            if (mode === "append" && current !== null) {
              return {
                jql: value?.jql ?? current.jql,
                filterName: value?.filterName ?? current.filterName,
                issues: current.issues.concat(issues),
                total
              };
            }
            return { jql: value?.jql ?? "", filterName: value?.filterName ?? null, issues, total };
          });
        } catch (error) {
          if (generation !== listGeneration.current || isAbort(error)) return;
          if (error?.code === "not-connected") {
            setPhase("setup");
            return;
          }
          if (error?.code === "invalid-credentials") {
            setSetupSite(siteRef.current);
            setSetupError(error);
            setPhase("setup");
            return;
          }
          setListError(error);
        } finally {
          if (generation === listGeneration.current) setListLoading(null);
        }
      }
      function runQuery(raw) {
        void loadPage({ query: raw, startAt: 0 }, "replace");
      }
      function runFilters(next = filters) {
        const value = {
          projects: next.projects.slice(),
          issueTypes: next.issueTypes.slice(),
          statuses: next.statuses.slice(),
          priorities: next.priorities.slice(),
          assignee: next.assignee,
          text: next.text.trim(),
          unresolvedOnly: next.unresolvedOnly !== false
        };
        searchTerm.current = "";
        setList(null);
        void loadPage({ filters: value, startAt: 0 }, "replace");
      }
      function resetFilters() {
        const empty = {
          projects: [],
          issueTypes: [],
          statuses: [],
          priorities: [],
          assignee: "currentUser",
          text: "",
          unresolvedOnly: true
        };
        setFilters(empty);
        setQuery("");
        setAdvanced(false);
        searchTerm.current = "";
        setList(null);
        void loadPage({ filters: empty, startAt: 0 }, "replace");
      }
      function loadMore() {
        if (list === null || listLoading !== null) return;
        void loadPage({ jql: list.jql, filterName: list.filterName, startAt: list.issues.length }, "append");
      }
      function refreshList() {
        if (list !== null) void loadPage({ jql: list.jql, filterName: list.filterName, startAt: 0 }, "replace");
        else void loadPage({ query: searchTerm.current, startAt: 0 }, "replace");
      }
      async function loadIssueBundle(key, ctrlSignal) {
        const [issueResult, commentsResult, transitionsResult] = await Promise.allSettled([
          callHost("issue", { key }, ctrlSignal),
          callHost("comments", { key }, ctrlSignal),
          callHost("transitions", { key }, ctrlSignal)
        ]);
        if (issueResult.status === "rejected") throw issueResult.reason;
        return {
          issue: issueResult.value,
          comments: commentsResult.status === "fulfilled" ? commentsResult.value : null,
          commentsError: commentsResult.status === "rejected" ? commentsResult.reason : null,
          transitions: transitionsResult.status === "fulfilled" && Array.isArray(transitionsResult.value) ? transitionsResult.value : [],
          transitionsError: transitionsResult.status === "rejected" ? transitionsResult.reason : null
        };
      }
      async function openIssue(key) {
        const generation = ++detailGeneration.current;
        setScreen("issue");
        setIssueKey(key);
        setDetail(null);
        setDetailError(null);
        setActionError(null);
        setNotice(null);
        setCommentText("");
        setTransitionId("");
        setExpandedFields([]);
        setSelectedAttachments([]);
        setAttachmentError(null);
        setAttachmentProgress(null);
        setSources([blankSource()]);
        setDetailLoading(true);
        try {
          const value = await loadIssueBundle(key, signal);
          if (generation !== detailGeneration.current) return;
          setDetail(value);
          setTransitionId("");
        } catch (error) {
          if (generation !== detailGeneration.current || isAbort(error)) return;
          setDetailError(error);
        } finally {
          if (generation === detailGeneration.current) setDetailLoading(false);
        }
      }
      async function refreshDetail() {
        const key = issueKey;
        if (key === null) return;
        const generation = ++detailGeneration.current;
        setDetailLoading(true);
        try {
          const value = await loadIssueBundle(key, signal);
          if (generation !== detailGeneration.current) return;
          setDetail(value);
          setDetailError(null);
          setTransitionId((previous) => value.transitions.some((transition) => transition.id === previous) ? previous : "");
        } catch (error) {
          if (generation !== detailGeneration.current || isAbort(error)) return;
          setDetailError(error);
        } finally {
          if (generation === detailGeneration.current) setDetailLoading(false);
        }
      }
      async function submitComment() {
        const key = issueKey;
        const text = commentText.trim();
        if (key === null || text === "" || commentBusy) return;
        setCommentBusy(true);
        setActionError(null);
        setNotice(null);
        try {
          await callHost("comment", { key, body: text }, signal);
          setCommentText("");
          setNotice(translate("notice.commentAdded"));
          await refreshDetail();
        } catch (error) {
          if (!isAbort(error)) setActionError(error);
        } finally {
          setCommentBusy(false);
        }
      }
      async function submitTransition() {
        const key = issueKey;
        if (key === null || transitionId === "" || transitionBusy) return;
        const id = transitionId;
        setTransitionBusy(true);
        setActionError(null);
        setNotice(null);
        try {
          await callHost("transition", { key, transitionId: id }, signal);
          setNotice(translate("notice.transitioned"));
          setTransitionId("");
          await refreshDetail();
          if (list !== null) void loadPage({ jql: list.jql, filterName: list.filterName, startAt: 0 }, "replace");
        } catch (error) {
          if (!isAbort(error)) setActionError(error);
        } finally {
          setTransitionBusy(false);
        }
      }
      function safeAttachmentName(name) {
        const cleaned = String(name ?? "attachment").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").trim();
        return cleaned.slice(0, 120) || "attachment";
      }
      function sortAttachments(list2) {
        return list2.slice().sort((a, b) => {
          const left = Date.parse(typeof a?.created === "string" ? a.created : "");
          const right = Date.parse(typeof b?.created === "string" ? b.created : "");
          return (Number.isFinite(left) ? left : 0) - (Number.isFinite(right) ? right : 0) || String(a?.id ?? "").localeCompare(String(b?.id ?? ""));
        });
      }
      async function chooseAttachmentFolder() {
        if (typeof window === "undefined" || typeof window.showDirectoryPicker !== "function") {
          setAttachmentError({ code: "unsupported", message: translate("attachment.folderUnsupported") });
          return null;
        }
        try {
          const handle = await window.showDirectoryPicker();
          setAttachmentDir(handle);
          setAttachmentDirName(typeof handle?.name === "string" ? handle.name : "");
          setAttachmentError(null);
          return handle;
        } catch (error) {
          if (error?.name === "AbortError") return null;
          setAttachmentError({ code: "folder", message: translate("attachment.failed") });
          return null;
        }
      }
      async function ensureAttachmentFolder() {
        if (attachmentDir !== null) return attachmentDir;
        return chooseAttachmentFolder();
      }
      async function downloadSelectedAttachments() {
        const key = issueKey;
        if (key === null || attachmentBusy || selectedAttachments.length === 0) return;
        const chosen = sortAttachments(Array.isArray(detail?.issue?.attachments) ? detail.issue.attachments : []).filter((attachment) => selectedAttachments.includes(attachment.id));
        if (chosen.length === 0) return;
        setAttachmentBusy(true);
        setAttachmentError(null);
        setNotice(null);
        setAttachmentProgress({ index: 0, fraction: 0, count: chosen.length });
        try {
          const dir = await ensureAttachmentFolder();
          const readBlob = async (url, index, expectedSize) => {
            const response = await fetch(url, { signal });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const headerLength = Number(response.headers.get("content-length"));
            const length = Number.isFinite(headerLength) && headerLength > 0 ? headerLength : Number(expectedSize);
            if (response.body === null || !Number.isFinite(length) || length <= 0) {
              const blob = await response.blob();
              setAttachmentProgress({ index, fraction: 1, count: chosen.length });
              return blob;
            }
            const reader = response.body.getReader();
            const chunks = [];
            let received = 0;
            let lastPaint = 0;
            for (; ; ) {
              const { done, value } = await reader.read();
              if (done === true) break;
              chunks.push(value);
              received += value.byteLength;
              const now = Date.now();
              if (now - lastPaint > 100) {
                lastPaint = now;
                setAttachmentProgress({ index, fraction: Math.min(1, received / length), count: chosen.length });
                if (typeof requestAnimationFrame === "function") {
                  await new Promise((resolve) => requestAnimationFrame(() => resolve(void 0)));
                }
              }
            }
            setAttachmentProgress({ index, fraction: 1, count: chosen.length });
            return new Blob(chunks, { type: response.headers.get("content-type") ?? "application/octet-stream" });
          };
          for (let index = 0; index < chosen.length; index += 1) {
            const attachment = chosen[index];
            const url = attachmentProxyUrl(attachment.id, attachment.filename, true);
            if (dir !== null && typeof dir.getDirectoryHandle === "function") {
              const folder = await dir.getDirectoryHandle(key, { create: true });
              const handle = await folder.getFileHandle(safeAttachmentName(attachment.filename), { create: true });
              const blob = await readBlob(url, index, attachment.size);
              const writable = await handle.createWritable();
              await writable.write(blob);
              await writable.close();
            } else {
              const link = document.createElement("a");
              link.href = url;
              link.download = `${key}-${safeAttachmentName(attachment.filename)}`;
              document.body.appendChild(link);
              link.click();
              link.remove();
              setAttachmentProgress({ index, fraction: 1, count: chosen.length });
            }
            setAttachmentProgress({ index: index + 1, fraction: 0, count: chosen.length });
          }
          let extractedCount = 0;
          if (dir !== null && typeof dir.getDirectoryHandle === "function") {
            extractedCount = await extractArchivesInPlace(await dir.getDirectoryHandle(key, { create: true }));
          }
          const downloaded = translate("attachment.downloaded", { count: chosen.length });
          setNotice(extractedCount > 0 ? `${downloaded} ${translate("attachment.extracted", { count: extractedCount })}` : downloaded);
          setSelectedAttachments([]);
        } catch (error) {
          if (!isAbort(error)) setAttachmentError({ code: "download", message: translate("attachment.failed") });
        } finally {
          setAttachmentBusy(false);
          setAttachmentProgress(null);
        }
      }
      async function saveConnection(event) {
        if (typeof event?.preventDefault === "function") event.preventDefault();
        if (setupBusy) return;
        if (setupSite.trim() === "") {
          setSetupError({ code: "setup", message: translate("setup.errorSite") });
          return;
        }
        if (setupPat.trim() === "") {
          setSetupError({ code: "setup", message: translate("setup.errorPat") });
          return;
        }
        setSetupBusy(true);
        setSetupError(null);
        try {
          const value = await callHost("connect", { siteUrl: setupSite, pat: setupPat }, signal);
          const siteUrl = typeof value?.siteUrl === "string" && value.siteUrl !== "" ? value.siteUrl : setupSite;
          siteRef.current = siteUrl;
          setConnection({ siteUrl, account: value?.account ?? null });
          setSetupPat("");
          setBootError(null);
          setList(null);
          setListError(null);
          setScreen("list");
          setPhase("ready");
          searchTerm.current = "";
          setFilters(DEFAULT_FILTERS);
          const defaultJql = typeof value?.defaultJql === "string" ? value.defaultJql.trim() : "";
          if (defaultJql !== "") {
            setQuery(defaultJql);
            setAdvanced(true);
          } else {
            setQuery("");
            setAdvanced(false);
          }
          await loadPage({ query: defaultJql, startAt: 0 }, "replace");
        } catch (error) {
          if (!isAbort(error)) setSetupError(error);
        } finally {
          setSetupBusy(false);
        }
      }
      function openSettings() {
        setSetupSite(connection?.siteUrl ?? DEFAULT_SITE);
        setSetupPat("");
        setSetupError(null);
        setPhase("setup");
      }
      function cancelSettings() {
        setSetupError(null);
        setSetupPat("");
        setPhase("ready");
      }
      function backToList() {
        detailGeneration.current += 1;
        setScreen("list");
        setIssueKey(null);
        setDetail(null);
        setDetailError(null);
        setActionError(null);
        setNotice(null);
        setSources([blankSource()]);
        setDetailLoading(false);
      }
      React.useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();
        const abort = () => {
          controller.abort();
        };
        if (signal !== void 0) {
          if (signal.aborted) controller.abort();
          else signal.addEventListener("abort", abort, { once: true });
        }
        setPhase("opening");
        setBootError(null);
        void (async () => {
          try {
            const status = await callHost("status", {}, controller.signal);
            if (cancelled) return;
            if (status?.configured === true) {
              setConnection({ siteUrl: status.siteUrl, account: status.account ?? null });
              siteRef.current = typeof status.siteUrl === "string" && status.siteUrl !== "" ? status.siteUrl : DEFAULT_SITE;
              setPhase("ready");
              const defaultJql = typeof status.defaultJql === "string" ? status.defaultJql.trim() : "";
              if (defaultJql !== "") {
                setQuery(defaultJql);
                setAdvanced(true);
                await loadPage({ query: defaultJql, startAt: 0 }, "replace", controller.signal);
              } else {
                await loadPage({ query: "", startAt: 0 }, "replace", controller.signal);
              }
            } else {
              setSetupSite(status?.defaultSite ?? DEFAULT_SITE);
              setPhase("setup");
            }
          } catch (error) {
            if (cancelled || isAbort(error)) return;
            if (error?.code === "invalid-credentials") {
              setSetupSite(error.details?.siteUrl ?? DEFAULT_SITE);
              setSetupError(error);
              setPhase("setup");
            } else {
              setBootError(error);
              setPhase("failed");
            }
          }
        })();
        return () => {
          cancelled = true;
          controller.abort();
          signal?.removeEventListener("abort", abort);
        };
      }, [bootAttempt]);
      React.useEffect(() => {
        if (connection === null) return void 0;
        let cancelled = false;
        setMeta(null);
        setMetaError(null);
        void (async () => {
          try {
            const value = await callHost("meta", {}, signal);
            if (!cancelled) setMeta(value ?? null);
          } catch (error) {
            if (!cancelled && !isAbort(error)) setMetaError(error);
          }
        })();
        return () => {
          cancelled = true;
        };
      }, [connection]);
      React.useEffect(() => {
        if (tabActions === void 0 || typeof tabActions.bindCommands !== "function") return void 0;
        return tabActions.bindCommands({
          refresh: () => {
            if (screen === "issue") void refreshDetail();
            else refreshList();
          }
        });
      }, [tabActions, screen]);
      function renderHeader() {
        const canBack = screen === "issue" || phase === "setup" && connection !== null;
        return h(
          "div",
          { className: "jira-header" },
          canBack ? h("button", {
            type: "button",
            className: "jira-icon-button",
            "aria-label": translate("back"),
            title: translate("back"),
            onClick: screen === "issue" ? backToList : cancelSettings
          }, h(
            "svg",
            { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true },
            h("path", { d: "M10 3 5 8l5 5", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })
          )) : null,
          phase !== "setup" ? h(
            "div",
            { className: "jira-header-text" },
            h(
              "div",
              { className: "jira-header-title-row" },
              h(JiraGlyph, { size: 18, className: "jira-header-logo" }),
              screen === "issue" && issueKey !== "" ? h("div", { className: "jira-header-title" }, issueKey) : null
            )
          ) : h("div", { className: "jira-header-title" }, translate("setup.title")),
          phase !== "setup" ? h("button", {
            type: "button",
            className: "jira-icon-button",
            "aria-label": translate("refresh"),
            title: translate("refresh"),
            disabled: phase !== "ready" || (screen === "list" ? listLoading !== null : detailLoading),
            onClick: () => {
              if (screen === "issue") {
                void refreshDetail();
              } else {
                refreshList();
              }
            }
          }, h(
            "svg",
            { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", "aria-hidden": true },
            h("path", { d: "M13 8a5 5 0 1 1-1.5-3.6M13 2.5V6h-3.5", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })
          )) : null,
          phase !== "setup" && screen !== "issue" ? h("button", {
            type: "button",
            className: "jira-icon-button",
            "aria-label": translate("settings"),
            title: translate("settings"),
            disabled: phase === "opening" || phase === "setup",
            onClick: openSettings
          }, h(
            "svg",
            { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true },
            h("circle", { cx: 12, cy: 12, r: 3, stroke: "currentColor", strokeWidth: 2 }),
            h("path", { d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" })
          )) : null
        );
      }
      function renderSetup() {
        return h(
          "div",
          { className: "jira-scroll" },
          h(
            "form",
            { className: "jira-form", onSubmit: saveConnection },
            h("p", { className: "jira-hint jira-setup-hint" }, translate("setup.hint")),
            h(
              "label",
              { className: "jira-label" },
              translate("setup.site"),
              h("input", {
                className: "jira-input",
                type: "text",
                inputMode: "url",
                value: setupSite,
                autoComplete: "off",
                spellCheck: false,
                placeholder: translate("setup.sitePlaceholder"),
                onChange: (event) => setSetupSite(event.target.value)
              })
            ),
            h(
              "label",
              { className: "jira-label" },
              translate("setup.pat"),
              h("input", {
                className: "jira-input",
                type: "password",
                value: setupPat,
                autoComplete: "off",
                spellCheck: false,
                placeholder: translate("setup.patPlaceholder"),
                onChange: (event) => setSetupPat(event.target.value)
              })
            ),
            setupError === null ? null : h(Failure, { error: setupError, t: translate }),
            h(
              "div",
              { className: "jira-actions" },
              h(
                "button",
                { type: "submit", className: "jira-button jira-button-primary", disabled: setupBusy },
                setupBusy ? translate("setup.connecting") : translate("setup.connect")
              )
            )
          )
        );
      }
      async function chooseSource(id) {
        if (typeof ctx.uiWorkspace?.pickDirectory !== "function") {
          setSources((current) => current.map((source) => source.id === id ? { ...source, error: { message: translate("analyze.pickerUnavailable") } } : source));
          return;
        }
        try {
          const path = await ctx.uiWorkspace.pickDirectory();
          if (path === null || path === void 0) return;
          setSources((current) => current.map((source) => source.id === id ? { ...source, path, branch: "", branches: [], error: null, loading: true } : source));
          const value = await callHost("branches", { path }, signal);
          const branches = Array.isArray(value?.branches) ? value.branches : [];
          setSources((current) => current.map((source) => source.id === id ? {
            ...source,
            branches,
            branch: branches.includes(value?.current) ? value.current : branches[0] ?? "",
            loading: false,
            error: branches.length === 0 ? { message: translate("analyze.branchNone") } : null
          } : source));
        } catch (error) {
          if (isAbort(error)) return;
          setSources((current) => current.map((source) => source.id === id ? { ...source, branches: [], branch: "", loading: false, error } : source));
        }
      }
      function patchSource(id, patch) {
        setSources((current) => current.map((source) => source.id === id ? { ...source, ...patch } : source));
      }
      const analysisReady = sources.length > 0 && sources.every((source) => source.loading !== true) && sources.some((source) => typeof source.path === "string" && source.path !== "" && typeof source.branch === "string" && source.branch !== "" && source.error === null);
      function analysisPrompt() {
        const issue = detail?.issue;
        if (issue === null || issue === void 0) return "";
        const chinese = localeId !== "en";
        const status = issue.status?.name ?? "";
        const priority = issue.priority?.name ?? "";
        const extraSkills = selectedSkills.filter((name) => name !== ANALYSIS_SKILL);
        const lines = [];
        if (chinese) {
          lines.push(`\u5148\u8C03\u7528 skill \u5DE5\u5177\u52A0\u8F7D ${ANALYSIS_SKILL}\uFF0C\u6309\u5B83\u7684\u6B65\u9AA4\u5206\u6790\u8FD9\u4E2A Jira issue\u3002`);
          if (extraSkills.length > 0) {
            lines.push(`\u53E6\u5916\uFF0C\u5148\u52A0\u8F7D\u8FD9\u4E9B\u989D\u5916 skill \u5E76\u9075\u5FAA\u5B83\u4EEC\u7684\u8981\u6C42\uFF1A${extraSkills.join("\u3001")}\u3002`);
          }
          lines.push(`\u5982\u9700\u6700\u65B0\u6570\u636E\uFF0C\u8C03\u7528 jira_issue \u5DE5\u5177\uFF08key: ${issue.key}\uFF09\u3002`);
          lines.push("", `Jira issue\uFF1A${issue.key} ${issue.summary}`);
          lines.push(`\u72B6\u6001\uFF1A${status || "\u2014"}\uFF1B\u7C7B\u578B\uFF1A${issue.issuetype || "\u2014"}\uFF1B\u4F18\u5148\u7EA7\uFF1A${priority || "\u2014"}\uFF1B\u7ECF\u529E\u4EBA\uFF1A${issue.assignee || "\u2014"}`);
          if (issue.description !== "") lines.push("", "\u63CF\u8FF0\uFF1A", truncateText(issue.description, 2e3));
        } else {
          lines.push(`First load the ${ANALYSIS_SKILL} skill with the skill tool and follow its steps to analyze this Jira issue.`);
          if (extraSkills.length > 0) {
            lines.push(`Also load these extra skills first and follow their requirements: ${extraSkills.join(", ")}.`);
          }
          lines.push(`For live data, call the jira_issue tool (key: ${issue.key}).`);
          lines.push("", `Jira issue: ${issue.key} ${issue.summary}`);
          lines.push(`Status: ${status || "-"}; Type: ${issue.issuetype || "-"}; Priority: ${priority || "-"}; Assignee: ${issue.assignee || "-"}`);
          if (issue.description !== "") lines.push("", "Description:", truncateText(issue.description, 2e3));
        }
        const comments = Array.isArray(detail?.comments?.comments) ? detail.comments.comments.slice(-5) : [];
        if (comments.length > 0) {
          lines.push("", chinese ? "\u6700\u8FD1\u8BC4\u8BBA\uFF1A" : "Recent comments:");
          comments.forEach((comment) => lines.push(`- ${comment.author || (chinese ? "\uFF08\u672A\u77E5\uFF09" : "unknown")}: ${truncateText(comment.body, 300)}`));
        }
        if (Array.isArray(issue.attachments) && issue.attachments.length > 0) {
          lines.push("", `${chinese ? "\u9644\u4EF6" : "Attachments"}: ${issue.attachments.map((attachment) => attachment.filename).join(chinese ? "\u3001" : ", ")}`);
        }
        const ready = sources.filter((source) => source.path && source.branch && !source.error && !source.loading);
        if (ready.length > 0) {
          lines.push("", chinese ? "\u6E90\u7801\u4E0E\u5206\u652F\uFF08\u8BF7\u5728\u8FD9\u4E9B\u8DEF\u5F84\u4E2D\u5B9A\u4F4D\u4EE3\u7801\uFF0C\u4E0D\u8981\u4FEE\u6539\u4EE3\u7801\uFF09\uFF1A" : "Source paths and branches (locate code in these paths; do not modify code):");
          ready.forEach((source) => lines.push(`- ${source.path} @ ${source.branch}`));
        }
        lines.push("", chinese ? "\u8981\u6C42\uFF1A\u53EA\u5206\u6790\u3001\u4E0D\u4FEE\u6539 Jira\u3002\u8BF7\u7ED9\u51FA\u95EE\u9898\u5B9A\u4F4D\u3001\u5F71\u54CD\u9762\u3001\u590D\u73B0/\u9A8C\u8BC1\u6B65\u9AA4\u548C\u4FEE\u590D\u5EFA\u8BAE\u3002" : "Requirements: analyze only; do not modify Jira. Cover the root cause, impact, reproduction or verification steps, and a suggested fix.");
        return lines.join("\n");
      }
      async function analyzeCurrent() {
        const prompt = analysisPrompt();
        if (prompt === "" || sessionId === void 0 || !analysisReady || analyzeBusy) return;
        setAnalyzeBusy(true);
        setActionError(null);
        setNotice(null);
        try {
          const binding = typeof ctx.sessions?.binding === "function" ? ctx.sessions.binding(sessionId) : void 0;
          if (binding === void 0) throw new Error("The Session is not loaded.");
          const result = await binding.session.prompt([{ type: "text", text: prompt }], "queue");
          if (result?.ok !== true) throw new Error(result?.error?.message ?? "The prompt was refused.");
          setNotice(translate("analyze.sent"));
        } catch {
          setActionError({ code: "analyze", message: translate("analyze.failed") });
        } finally {
          setAnalyzeBusy(false);
        }
      }
      function analyzeNew() {
        const prompt = analysisPrompt();
        if (prompt === "" || !analysisReady) return;
        setActionError(null);
        setNotice(null);
        try {
          if (typeof ctx.uiWorkspace?.startSession !== "function") throw new Error("Workspace service is unavailable.");
          ctx.uiWorkspace.startSession(void 0, { prompt, whenDraftExists: "append" });
          setNotice(translate("analyze.draft"));
        } catch {
          setActionError({ code: "analyze", message: translate("analyze.failed") });
        }
      }
      async function copyPrompt() {
        const prompt = analysisPrompt();
        if (prompt === "" || !analysisReady) return;
        setActionError(null);
        try {
          await navigator.clipboard.writeText(prompt);
          setNotice(translate("analyze.copied"));
        } catch {
          setActionError({ code: "analyze", message: translate("analyze.failed") });
        }
      }
      function renderFilterBar() {
        if (advanced) {
          return h(
            "div",
            { className: "jira-filter" },
            h("input", {
              className: "jira-control",
              type: "text",
              value: query,
              spellCheck: false,
              "aria-label": translate("filter.label"),
              placeholder: translate("filter.placeholder"),
              onChange: (event) => setQuery(event.target.value),
              onKeyDown: (event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                runQuery(event.currentTarget.value);
              }
            }),
            h(
              "div",
              { className: "jira-actions" },
              h("button", {
                type: "button",
                className: "jira-button jira-button-primary",
                disabled: listLoading !== null,
                onClick: () => runQuery(query)
              }, translate("filter.query")),
              h("button", { type: "button", className: "jira-button", onClick: () => setAdvanced(false) }, translate("filters.basic"))
            )
          );
        }
        const projects = Array.isArray(meta?.projects) ? meta.projects : [];
        const namesOf = (value) => (Array.isArray(value) ? value : []).map((item) => item?.name).filter((name) => typeof name === "string" && name !== "");
        const issueTypes = namesOf(meta?.issueTypes);
        const statuses = namesOf(meta?.statuses);
        const priorities = namesOf(meta?.priorities);
        const any = translate("filters.all");
        const optionsOf = (names) => names.map((name) => ({ value: name, label: name }));
        const assigneeMode = filters.assignee === "currentUser" || filters.assignee === "all" ? filters.assignee : "custom";
        const projectOptions = projects.map((project) => ({ value: project.key, label: project.key + " \xB7 " + project.name }));
        const listOf = (key) => Array.isArray(filters[key]) ? filters[key] : [];
        const activeFilters = [];
        if (listOf("projects").length > 0) {
          activeFilters.push({ key: "projects", label: translate("filters.project"), value: listOf("projects").join(", ") });
        }
        if (listOf("issueTypes").length > 0) {
          activeFilters.push({ key: "issueTypes", label: translate("filters.issueType"), value: listOf("issueTypes").join(", ") });
        }
        if (listOf("statuses").length > 0) {
          activeFilters.push({ key: "statuses", label: translate("filters.status"), value: listOf("statuses").join(", ") });
        }
        if (listOf("priorities").length > 0) {
          activeFilters.push({ key: "priorities", label: translate("filters.priority"), value: listOf("priorities").join(", ") });
        }
        if (assigneeMode === "custom" && filters.assignee !== "") {
          activeFilters.push({ key: "assignee", label: translate("filters.assignee"), value: filters.assignee });
        }
        if (filters.unresolvedOnly === false) {
          activeFilters.push({ key: "unresolvedOnly", label: translate("filters.unresolved"), value: translate("filters.all") });
        }
        function clearFilter(key) {
          setFilters((current) => key === "assignee" ? { ...current, assignee: "currentUser" } : key === "unresolvedOnly" ? { ...current, unresolvedOnly: true } : { ...current, [key]: [] });
        }
        const chip = (key, labelKey, value) => h(
          "span",
          { key, className: "jira-filter-chip jira-chip-active" },
          h("span", { className: "jira-chip-key" }, labelKey),
          h("span", { className: "jira-chip-value" }, value),
          h("button", {
            type: "button",
            className: "jira-chip-remove",
            "aria-label": translate("filters.removeFilter"),
            onClick: () => clearFilter(key)
          }, "\xD7")
        );
        return h(
          "div",
          { className: "jira-filters" },
          h(
            "div",
            { className: "jira-filter-bar" },
            h(
              "button",
              {
                type: "button",
                className: "jira-filter-chip jira-filter-chip-toggle",
                "aria-expanded": filtersOpen,
                onClick: () => setFiltersOpen((open) => !open)
              },
              h("span", { className: "jira-chip-key" }, translate("filters.toggle")),
              activeFilters.length > 0 ? h("span", { className: "jira-chip-count" }, String(activeFilters.length)) : null,
              h("span", { className: "jira-chip-caret", "aria-hidden": true }, filtersOpen ? "\u25B4" : "\u25BE")
            ),
            filtersOpen ? h(MultiSelect, {
              variant: "chip",
              label: translate("filters.project"),
              options: projectOptions,
              selected: listOf("projects"),
              allLabel: any,
              doneLabel: translate("filters.done"),
              searchPlaceholder: translate("filters.findProject"),
              clearLabel: translate("filters.clearSearch"),
              noMatchLabel: translate("filters.noMatch"),
              onChange: (next) => setFilters((current) => ({ ...current, projects: next }))
            }) : null,
            filtersOpen ? h(MultiSelect, {
              variant: "chip",
              label: translate("filters.issueType"),
              options: optionsOf(issueTypes),
              selected: listOf("issueTypes"),
              allLabel: any,
              doneLabel: translate("filters.done"),
              searchPlaceholder: translate("filters.findIssueType"),
              clearLabel: translate("filters.clearSearch"),
              noMatchLabel: translate("filters.noMatch"),
              onChange: (next) => setFilters((current) => ({ ...current, issueTypes: next }))
            }) : null,
            filtersOpen ? h(MultiSelect, {
              variant: "chip",
              label: translate("filters.status"),
              options: optionsOf(statuses),
              selected: listOf("statuses"),
              allLabel: any,
              doneLabel: translate("filters.done"),
              searchPlaceholder: translate("filters.findStatus"),
              clearLabel: translate("filters.clearSearch"),
              noMatchLabel: translate("filters.noMatch"),
              onChange: (next) => setFilters((current) => ({ ...current, statuses: next }))
            }) : null,
            filtersOpen ? h(MultiSelect, {
              variant: "chip",
              label: translate("filters.priority"),
              options: optionsOf(priorities),
              selected: listOf("priorities"),
              allLabel: any,
              doneLabel: translate("filters.done"),
              searchPlaceholder: translate("filters.findPriority"),
              clearLabel: translate("filters.clearSearch"),
              noMatchLabel: translate("filters.noMatch"),
              onChange: (next) => setFilters((current) => ({ ...current, priorities: next }))
            }) : null,
            filtersOpen ? h(
              "span",
              { className: "jira-filter-chip jira-filter-chip-select" },
              h("span", { className: "jira-chip-key" }, translate("filters.assignee")),
              h(
                "select",
                {
                  className: "jira-chip-native-select",
                  value: assigneeMode,
                  "aria-label": translate("filters.assignee"),
                  onChange: (event) => setFilters((current) => ({
                    ...current,
                    assignee: event.target.value === "custom" ? current.assignee === "currentUser" || current.assignee === "all" ? "" : current.assignee : event.target.value
                  }))
                },
                h("option", { value: "currentUser" }, translate("filters.currentUser")),
                h("option", { value: "all" }, any),
                h("option", { value: "custom" }, translate("filters.customUser"))
              )
            ) : null,
            filtersOpen && assigneeMode === "custom" ? h(
              "span",
              { className: "jira-filter-chip jira-filter-chip-input" },
              h("input", {
                className: "jira-chip-input-field",
                type: "text",
                value: filters.assignee,
                placeholder: translate("filters.userPlaceholder"),
                spellCheck: false,
                "aria-label": translate("filters.userPlaceholder"),
                onChange: (event) => setFilters((current) => ({ ...current, assignee: event.target.value }))
              })
            ) : null,
            filtersOpen ? h(
              "label",
              { className: "jira-filter-chip jira-filter-chip-check" },
              h("input", {
                type: "checkbox",
                checked: filters.unresolvedOnly !== false,
                onChange: (event) => setFilters((current) => ({ ...current, unresolvedOnly: event.target.checked }))
              }),
              h("span", null, translate("filters.unresolved"))
            ) : null,
            !filtersOpen ? activeFilters.map((entry) => chip(entry.key, entry.label, entry.value)) : null
          ),
          h("input", {
            className: "jira-control jira-filter-text",
            type: "text",
            value: filters.text,
            spellCheck: false,
            placeholder: translate("filters.textPlaceholder"),
            "aria-label": translate("filters.text"),
            onChange: (event) => setFilters((current) => ({ ...current, text: event.target.value })),
            onKeyDown: (event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              runFilters();
            }
          }),
          h(
            "div",
            { className: "jira-actions jira-filter-actions" },
            h("button", {
              type: "button",
              className: "jira-button jira-button-solid",
              disabled: listLoading !== null,
              onClick: () => runFilters()
            }, translate("filters.search")),
            h("button", {
              type: "button",
              className: "jira-button",
              disabled: listLoading !== null,
              onClick: resetFilters
            }, translate("filters.reset")),
            h("button", {
              type: "button",
              className: "jira-button jira-button-quiet",
              onClick: () => setAdvanced(true)
            }, translate("filters.advanced"))
          ),
          metaError !== null ? h("span", { className: "jira-hint" }, translate("filters.optionsFailed")) : meta === null && connection !== null ? h("span", { className: "jira-hint" }, translate("filters.loadingOptions")) : null,
          list !== null && list.filterName !== null ? h("span", { className: "jira-hint jira-filter-name" }, translate("filter.saved", { name: list.filterName })) : null
        );
      }
      function renderList() {
        const issues = list === null ? [] : list.issues;
        const total = list === null ? 0 : list.total;
        const metaChips = (issue) => {
          const nodes = [];
          const versions = Array.isArray(issue.versions) ? issue.versions : [];
          const labels = Array.isArray(issue.labels) ? issue.labels : [];
          const versionsText = versions.join(", ");
          if (versionsText !== "") {
            nodes.push(h("span", {
              className: "jira-meta-chip",
              title: `${translate("list.versions")}: ${versionsText}`
            }, versionsText));
          }
          labels.slice(0, 2).forEach((label) => {
            nodes.push(h("span", {
              className: "jira-meta-chip jira-meta-chip-label",
              title: `${translate("list.labels")}: ${label}`
            }, `# ${label}`));
          });
          if (labels.length > 2) {
            nodes.push(h("span", {
              className: "jira-meta-chip",
              title: `${translate("list.labels")}: ${labels.join(", ")}`
            }, `+${labels.length - 2}`));
          }
          if (typeof issue.reporter === "string" && issue.reporter !== "") {
            nodes.push(h("span", {
              className: "jira-meta-reporter",
              title: `${translate("list.reporter")}: ${issue.reporter}`
            }, `@ ${issue.reporter}`));
          }
          return nodes;
        };
        return h(
          "div",
          { className: "jira-scroll" },
          renderFilterBar(),
          h("div", { className: "jira-filter-divider" }),
          listError === null ? null : h(Failure, { error: listError, t: translate, onRetry: refreshList }),
          listLoading === "replace" && list === null ? h(Loading, { label: translate("list.loading") }) : null,
          list !== null && issues.length === 0 && listLoading === null ? h("div", { className: "jira-empty" }, translate("list.empty")) : null,
          list === null ? null : h("ul", { className: "jira-list" }, issues.map((issue) => {
            const priorityName = issue.priority === null || issue.priority.name === "" ? translate("list.noPriority") : issue.priority.name;
            const priorityClass = priorityName === translate("list.noPriority") ? "jira-meta-chip jira-meta-chip-none" : "jira-meta-chip jira-meta-chip-priority";
            return h(
              "li",
              { key: issue.key },
              h(
                "button",
                { type: "button", className: "jira-row", onClick: () => void openIssue(issue.key) },
                h(
                  "span",
                  { className: "jira-row-top" },
                  h("span", { className: "jira-row-key" }, issue.key),
                  h(
                    "span",
                    { className: "jira-row-title", title: issue.summary },
                    issue.summary === "" ? translate("list.untitled") : issue.summary
                  ),
                  h("span", {
                    className: "jira-row-time",
                    title: formatDateTime(issue.updated, localeId)
                  }, formatRelative(issue.updated, localeId))
                ),
                h(
                  "span",
                  { className: "jira-row-meta" },
                  h(StatusChip, { status: issue.status, fallback: translate("list.unknownStatus") }),
                  h("span", { className: priorityClass, title: priorityName }, priorityName),
                  ...metaChips(issue)
                )
              )
            );
          })),
          list !== null && issues.length > 0 && issues.length < total ? h(
            "div",
            { className: "jira-more" },
            h("span", { className: "jira-hint" }, translate("list.progress", { loaded: issues.length, total })),
            h("button", {
              type: "button",
              className: "jira-button",
              disabled: listLoading !== null,
              onClick: loadMore
            }, listLoading === "append" ? translate("list.loadingMore") : translate("list.more"))
          ) : null
        );
      }
      function renderDetail() {
        const issue = detail?.issue ?? null;
        const comments = detail?.comments ?? null;
        const listSeparator = localeTag(localeId).startsWith("zh") ? "\u3001" : ", ";
        const listText = (items) => Array.isArray(items) && items.length > 0 ? items.join(listSeparator) : "";
        const dateText = (iso) => typeof iso === "string" && iso !== "" ? formatDateTime(iso, localeId) : "";
        const customValues = new Map(
          (Array.isArray(issue?.customFields) ? issue.customFields : []).map((field) => [field.label, field.value])
        );
        const customValue = (label) => {
          const value = customValues.get(label);
          return typeof value === "string" ? value : "";
        };
        const hasValue = (value) => value !== "" && value !== null && value !== void 0;
        const toggleField = (key) => setExpandedFields((current) => current.includes(key) ? current.filter((item) => item !== key) : current.concat(key));
        const pill = (tone, text) => h("span", { className: `jira-pill jira-pill-${tone}` }, text);
        const statusTone = issue?.status?.category === "done" ? "success" : issue?.status?.category === "indeterminate" ? "warn" : "brand";
        const attachments = sortAttachments(Array.isArray(issue?.attachments) ? issue.attachments : []);
        const progressPercent = attachmentProgress === null ? 0 : Math.min(100, Math.max(0, Math.round(
          (attachmentProgress.index + attachmentProgress.fraction) / attachmentProgress.count * 100
        )));
        const renderedComments = Array.isArray(comments?.comments) ? comments.comments : [];
        const transitions = Array.isArray(detail?.transitions) ? detail.transitions : [];
        const currentStatusName = issue?.status?.name ?? "";
        const nextTransitions = transitions.filter((transition) => {
          const target = transition.to?.name ?? "";
          return target !== "" && target !== currentStatusName;
        });
        const fieldList = [
          { key: "assignee", label: translate("field.assignee"), value: issue?.assignee ?? "" },
          { key: "reporter", label: translate("field.reporter"), value: issue?.reporter ?? "" },
          { key: "type", label: translate("field.type"), value: issue?.issuetype ?? "" },
          {
            key: "status",
            label: translate("field.status"),
            value: issue?.status?.name ?? "",
            node: () => nextTransitions.length === 0 ? h(
              "span",
              { className: `jira-pill jira-pill-${statusTone}` },
              h("span", { className: "jira-pill-dot" }),
              issue.status.name
            ) : h(
              "div",
              { className: "jira-status-edit" },
              h(
                "select",
                {
                  className: "jira-control jira-select jira-status-select",
                  value: transitionId,
                  "aria-label": translate("field.status"),
                  disabled: transitionBusy,
                  onChange: (event) => setTransitionId(event.target.value)
                },
                h("option", { value: "" }, currentStatusName === "" ? translate("list.unknownStatus") : currentStatusName),
                nextTransitions.map((transition) => h(
                  "option",
                  { key: transition.id, value: transition.id },
                  transition.to.name
                ))
              ),
              transitionId === "" ? null : h("button", {
                type: "button",
                className: "jira-status-confirm",
                disabled: transitionBusy,
                title: translate("transition.submit"),
                "aria-label": translate("transition.submit"),
                onClick: () => void submitTransition()
              }, transitionBusy ? "\u2026" : "\u2713")
            )
          },
          {
            key: "priority",
            label: translate("field.priority"),
            value: issue?.priority?.name ?? "",
            node: () => pill("brand", issue.priority.name)
          },
          { key: "resolution", label: translate("field.resolution"), value: issue?.resolution ?? "" },
          { key: "affectsVersions", label: translate("field.affectsVersions"), value: listText(issue?.versions) },
          { key: "fixVersions", label: translate("field.fixVersions"), value: listText(issue?.fixVersions) },
          { key: "components", label: translate("field.components"), value: listText(issue?.components) },
          { key: "labels", label: translate("field.labels"), value: listText(issue?.labels) },
          {
            key: "severity",
            label: "\u4E25\u91CD\u7A0B\u5EA6",
            value: customValue("\u4E25\u91CD\u7A0B\u5EA6"),
            node: () => pill("error", customValue("\u4E25\u91CD\u7A0B\u5EA6"))
          },
          { key: "reproducibility", label: "\u590D\u73B0\u6982\u7387", value: customValue("\u590D\u73B0\u6982\u7387") },
          { key: "problemDescription", label: "\u95EE\u9898\u63CF\u8FF0", value: customValue("\u95EE\u9898\u63CF\u8FF0"), wide: true, clamp: true },
          { key: "defectType", label: "\u7F3A\u9677\u7C7B\u578B", value: customValue("\u7F3A\u9677\u7C7B\u578B") },
          { key: "delayReason", label: "\u63A8\u8FDF\u539F\u56E0", value: customValue("\u63A8\u8FDF\u539F\u56E0"), wide: true, clamp: true },
          { key: "regression", label: "\u56DE\u5F52\u8BE6\u60C5", value: customValue("\u56DE\u5F52\u8BE6\u60C5"), wide: true, clamp: true },
          { key: "remark", label: "\u5907\u6CE8", value: customValue("\u5907\u6CE8"), wide: true, clamp: true },
          { key: "due", label: translate("field.due"), value: dateText(issue?.due) },
          { key: "created", label: translate("field.created"), value: dateText(issue?.created) },
          { key: "plannedUngroupTime", label: "\u8BA1\u5212\u89E3\u7EC4\u65F6\u95F4", value: customValue("\u8BA1\u5212\u89E3\u7EC4\u65F6\u95F4") }
        ];
        const visibleFields = fieldList.filter((field) => hasValue(field.value));
        const descriptionRich = sanitizeHtml(issue?.descriptionHtml, connection?.siteUrl, ui);
        const descriptionText = issue?.description;
        const hasDescription = descriptionRich !== null || hasValue(descriptionText);
        const descriptionNode = descriptionRich !== null ? h("div", { className: "jira-prose jira-rich" }, ...descriptionRich) : h("p", { className: "jira-prose" }, descriptionText);
        return h(
          "div",
          { className: "jira-scroll" },
          detailLoading && detail === null ? h(Loading, { label: translate("detail.loading") }) : null,
          detailError === null ? null : h(Failure, {
            error: detailError,
            t: translate,
            onRetry: () => {
              if (issueKey !== null) void openIssue(issueKey);
            }
          }),
          detail === null ? null : h(
            React.Fragment,
            null,
            h(
              "div",
              { className: "jira-detail-head" },
              h(
                "div",
                { className: "jira-detail-heading" },
                h(
                  "div",
                  { className: "jira-detail-eyebrow" },
                  h("span", { className: "jira-detail-key" }, issue.key),
                  issue.project?.name ? h("span", { className: "jira-detail-scope" }, issue.project.name) : null,
                  connection?.siteUrl ? h("a", {
                    className: "jira-detail-link",
                    href: `${connection.siteUrl}/browse/${issue.key}`,
                    target: "_blank",
                    rel: "noreferrer noopener"
                  }, translate("detail.openInJira")) : null
                ),
                h(
                  "div",
                  { className: "jira-detail-title", title: issue.summary },
                  issue.summary === "" ? translate("list.untitled") : issue.summary
                )
              )
            ),
            h("div", { className: "jira-fields" }, ...visibleFields.map((field) => {
              let content;
              if (field.node !== void 0) content = field.node();
              else if (field.clamp === true) {
                content = h(ClampedValue, {
                  text: field.value,
                  expanded: expandedFields.includes(field.key),
                  onToggle: () => toggleField(field.key),
                  expandLabel: translate("detail.expand"),
                  collapseLabel: translate("detail.collapse")
                });
              } else content = field.value;
              return h(Field, {
                key: field.key,
                label: field.label,
                className: field.wide === true ? "jira-field-wide" : void 0
              }, content);
            })),
            hasDescription === true ? h(
              "section",
              { className: "jira-section" },
              h("h3", null, translate("detail.description")),
              descriptionNode
            ) : null,
            attachments.length > 0 ? h(
              "section",
              { className: "jira-section" },
              h("h3", null, translate("detail.attachments", { count: attachments.length })),
              h(
                "div",
                { className: "jira-attachment-bar" },
                h("button", {
                  type: "button",
                  className: "jira-button",
                  disabled: attachmentBusy,
                  title: attachmentDirName === "" ? translate("attachment.chooseFolder") : translate("attachment.folder", { name: attachmentDirName }),
                  onClick: () => void chooseAttachmentFolder()
                }, attachmentDirName === "" ? translate("attachment.chooseFolder") : attachmentDirName),
                h(
                  "button",
                  {
                    type: "button",
                    className: "jira-button jira-button-primary jira-download-button",
                    disabled: attachmentBusy || selectedAttachments.length === 0,
                    "aria-label": attachmentProgress === null ? translate("attachment.downloadSelected", { count: selectedAttachments.length }) : translate("attachment.downloading", {
                      current: attachmentProgress.index + 1,
                      total: attachmentProgress.count
                    }),
                    onClick: () => void downloadSelectedAttachments()
                  },
                  attachmentProgress === null ? null : h("span", {
                    className: "jira-download-fill",
                    style: { width: `${progressPercent}%` }
                  }),
                  h(
                    "span",
                    { className: "jira-download-label" },
                    attachmentProgress === null ? translate("attachment.downloadSelected", { count: selectedAttachments.length }) : translate("attachment.downloadingShort", { percent: progressPercent })
                  )
                )
              ),
              attachmentError === null ? null : h(Failure, { error: attachmentError, t: translate }),
              h("div", { className: "jira-attachments" }, attachments.map((attachment) => h(
                "div",
                { key: attachment.id, className: "jira-attachment" },
                h(
                  "label",
                  { className: "jira-attachment-check" },
                  h("input", {
                    type: "checkbox",
                    checked: selectedAttachments.includes(attachment.id),
                    onChange: () => setSelectedAttachments((current) => current.includes(attachment.id) ? current.filter((id) => id !== attachment.id) : current.concat(attachment.id))
                  })
                ),
                /^image\//i.test(attachment.mimeType) ? h("a", {
                  className: "jira-attachment-preview",
                  href: attachmentProxyUrl(attachment.id, attachment.filename, true),
                  target: "_blank",
                  rel: "noreferrer noopener"
                }, h("img", {
                  src: attachmentProxyUrl(attachment.id, attachment.filename, false),
                  alt: attachment.filename,
                  loading: "lazy"
                })) : null,
                h("a", {
                  className: "jira-attachment-link",
                  href: attachmentProxyUrl(attachment.id, attachment.filename, true),
                  download: attachment.filename,
                  target: "_blank",
                  rel: "noreferrer noopener"
                }, attachment.filename),
                attachment.size > 0 ? h("span", { className: "jira-attachment-size" }, formatBytes(attachment.size)) : null,
                attachment.created === "" ? null : h("span", {
                  className: "jira-attachment-date",
                  title: formatDateTime(attachment.created, localeId)
                }, formatDateTime(attachment.created, localeId))
              )))
            ) : null,
            h(
              "section",
              { className: "jira-section" },
              h("h3", null, comments === null ? translate("detail.commentsTitle") : translate("detail.comments", {
                count: typeof comments.total === "number" ? comments.total : renderedComments.length
              })),
              comments === null && detail.commentsError !== null ? h(Failure, { error: detail.commentsError, t: translate, onRetry: () => void refreshDetail() }) : null,
              comments !== null && renderedComments.length === 0 ? h("p", { className: "jira-hint" }, translate("detail.commentsEmpty")) : null,
              comments === null ? null : h("div", { className: "jira-comments" }, renderedComments.map((comment) => h(
                "div",
                { key: comment.id, className: "jira-comment" },
                h(
                  "div",
                  { className: "jira-comment-meta" },
                  h("span", { className: "jira-comment-author" }, comment.author === "" ? translate("field.none") : comment.author),
                  h("span", { title: formatDateTime(comment.created, localeId) }, formatDateTime(comment.created, localeId))
                ),
                (() => {
                  const rich = sanitizeHtml(comment.bodyHtml, connection?.siteUrl, ui);
                  return rich !== null ? h("div", { className: "jira-prose jira-rich" }, ...rich) : h("p", { className: "jira-prose" }, comment.body);
                })()
              ))),
              comments !== null && comments.omitted > 0 ? h("p", { className: "jira-hint" }, translate("detail.commentsOmitted", {
                shown: renderedComments.length,
                total: comments.total
              })) : null,
              h(
                "div",
                { className: "jira-composer" },
                h("textarea", {
                  className: "jira-textarea",
                  value: commentText,
                  maxLength: 32767,
                  placeholder: translate("comment.placeholder"),
                  "aria-label": translate("comment.placeholder"),
                  disabled: commentBusy,
                  onChange: (event) => setCommentText(event.target.value)
                }),
                h(
                  "div",
                  { className: "jira-actions" },
                  h("button", {
                    type: "button",
                    className: "jira-button jira-button-primary",
                    disabled: commentBusy || commentText.trim() === "",
                    onClick: () => void submitComment()
                  }, commentBusy ? translate("comment.sending") : translate("comment.send"))
                )
              )
            ),
            renderAnalyzeBlock(),
            actionError === null ? null : h(Failure, { error: actionError, t: translate }),
            notice === null ? null : h("p", { className: "jira-success", role: "status" }, notice)
          )
        );
      }
      function renderAnalyzeBlock() {
        if (phase !== "ready" || screen !== "issue" || detail === null) return null;
        return h(
          "section",
          { className: "jira-section jira-analyze-block" },
          h("h3", null, translate("analyze.title")),
          sources.map((source, index) => h(
            "div",
            { key: source.id, className: "jira-source" },
            h(
              "div",
              { className: "jira-source-row" },
              h("span", { className: "jira-source-index" }, String(index + 1)),
              h("span", { className: "jira-source-label" }, translate("analyze.source")),
              h("button", {
                type: "button",
                className: "jira-control jira-source-button",
                title: source.path || void 0,
                onClick: () => void chooseSource(source.id)
              }, h("span", { className: "jira-control-value" }, source.path || translate("analyze.sourceChoose"))),
              h("span", { className: "jira-source-label" }, translate("analyze.branch")),
              source.loading ? h("span", { className: "jira-hint jira-source-loading" }, translate("analyze.branchLoading")) : h(
                "select",
                {
                  className: "jira-control jira-select jira-source-branch",
                  value: source.branch,
                  disabled: source.branches.length === 0,
                  "aria-label": translate("analyze.branch"),
                  onChange: (event) => patchSource(source.id, { branch: event.target.value })
                },
                h("option", { value: "" }, source.path === "" ? translate("analyze.branchPlaceholder") : translate("analyze.branchNone")),
                source.branches.map((branch) => h("option", { key: branch, value: branch }, branch))
              ),
              sources.length > 1 ? h("button", {
                type: "button",
                className: "jira-icon-button jira-source-remove",
                "aria-label": translate("analyze.remove"),
                title: translate("analyze.remove"),
                onClick: () => setSources((current) => current.filter((item) => item.id !== source.id))
              }, "\u2212") : null
            ),
            source.error !== null ? h(
              "p",
              { className: "jira-hint jira-source-error" },
              translate("analyze.branchFailed", { message: source.error?.message ?? "" })
            ) : null
          )),
          h("button", {
            type: "button",
            className: "jira-analyze-add",
            onClick: () => setSources((current) => current.concat([blankSource()]))
          }, "+ " + translate("analyze.add")),
          skillLoading ? h("p", { className: "jira-hint" }, translate("analyze.skillsLoading")) : null,
          skillError === null ? null : h("p", { className: "jira-hint jira-source-error" }, translate("analyze.skillsFailed")),
          h(
            "div",
            { className: "jira-analyze-footer" },
            h(
              "div",
              { className: "jira-analyze-skill" },
              skillOptions.length > 0 ? h(MultiSelect, {
                label: translate("analyze.skills"),
                options: skillOptions,
                selected: selectedSkills,
                allLabel: translate("analyze.skillsNone"),
                doneLabel: translate("filters.done"),
                searchPlaceholder: translate("analyze.skillsSearch"),
                clearLabel: translate("filters.clearSearch"),
                noMatchLabel: translate("filters.noMatch"),
                onChange: setSelectedSkills
              }) : null
            ),
            h(
              "div",
              { className: "jira-analyze-actions" },
              h("button", {
                type: "button",
                className: "jira-menu-item",
                disabled: !analysisReady || sessionId === void 0,
                onClick: () => void analyzeCurrent()
              }, analyzeBusy ? translate("analyze.running") : translate("analyze.current")),
              h("button", {
                type: "button",
                className: "jira-menu-item",
                disabled: !analysisReady,
                onClick: analyzeNew
              }, translate("analyze.new")),
              h("button", {
                type: "button",
                className: "jira-menu-item",
                disabled: !analysisReady,
                onClick: () => void copyPrompt()
              }, translate("analyze.copy"))
            )
          ),
          analysisReady ? null : h("p", { className: "jira-hint" }, translate("analyze.disabledHint"))
        );
      }
      let body;
      if (phase === "opening") body = h(Loading, { label: translate("loading") });
      else if (phase === "setup") body = renderSetup();
      else if (phase === "failed") {
        body = h(
          "div",
          { className: "jira-scroll" },
          h(Failure, { error: bootError, t: translate, onRetry: () => setBootAttempt((attempt) => attempt + 1) })
        );
      } else {
        body = screen === "issue" ? renderDetail() : renderList();
      }
      return h("div", { className: "jira-panel" }, renderHeader(), body);
    };
  }
  function createJiraPanelTitle(ui) {
    const { JiraGlyph } = makeIcons(ui);
    return function JiraPanelTitle() {
      return JiraGlyph({ size: 16, className: "jira-chip-glyph" });
    };
  }

  // client/main.js
  window.__ModuleLoader__.load({
    id: PACKAGE_NAME,
    factory(require2) {
      const React = require2("react");
      const h = React.createElement;
      const ui = { h, React };
      const { JiraGlyph, JiraMark } = makeIcons(ui);
      return {
        inject: INJECT,
        apply(ctx) {
          try {
            ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), "dsh-jira-board: dictionaries");
          } catch (error) {
            console.warn("dsh-jira-board: locale registration failed", error);
          }
          ctx.effect(() => {
            const style = document.createElement("style");
            style.dataset.plugin = PACKAGE_NAME;
            style.textContent = CSS;
            document.head.appendChild(style);
            return () => {
              style.remove();
            };
          }, "dsh-jira-board: styles");
          function translate(key, params) {
            try {
              const value = ctx.locale.bind(NS)(key, params);
              return typeof value === "string" && value !== "" ? value : fill(DICTIONARIES.zh[key] ?? key, params);
            } catch {
              return fill(DICTIONARIES.zh[key] ?? key, params);
            }
          }
          ctx.effect(() => ctx.sidebarRightTabs.register({
            id: PACKAGE_NAME,
            kind: TAB_KIND,
            keepMounted: true,
            title: () => translate("chipTitle"),
            guide: [{
              id: "panel",
              order: 40,
              title: () => translate("title"),
              description: () => translate("guide.description"),
              icon: JiraMark
            }]
          }), "dsh-jira-board: tab type");
          ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
            name: "sidebar.right.pane.tab",
            key: PACKAGE_NAME,
            locale: NS
          }, createJiraPanel(ctx, ui))), "dsh-jira-board: tab body");
          ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register({
            name: "sidebar.right.pane.tab.title",
            key: PACKAGE_NAME,
            locale: NS
          }, createJiraPanelTitle(ui))), "dsh-jira-board: tab title");
          ctx.effect(() => ctx.slots.inject("conversation.session.header.utilities", () => ctx.slots.register({
            name: "conversation.session.header.utilities",
            id: "jira-panel",
            // Far left of the utility row, ahead of change-request and sharing chips
            // that can grow wide; the row is right-aligned and clips at the edge.
            order: -100,
            locale: NS
          }, function JiraHeaderAction() {
            return h(
              "button",
              {
                type: "button",
                className: "jira-header-button",
                title: translate("title"),
                onClick: () => {
                  try {
                    if (typeof ctx.sidebarRight?.openTab === "function") ctx.sidebarRight.openTab(TAB_KIND);
                  } catch (error) {
                    console.warn("dsh-jira-board: opening the panel from the header failed", error);
                  }
                }
              },
              h(JiraMark, { size: 14, className: "jira-chip-glyph" })
            );
          })), "dsh-jira-board: header quick entry");
          ctx.effect(() => () => {
            if (typeof ctx.get !== "function") return;
            const sidebar = ctx.get("sidebarRight");
            if (sidebar === void 0 || sidebar === null) return;
            let open = [];
            try {
              open = sidebar.openTabs?.getSnapshot?.() ?? [];
            } catch (error) {
              console.warn("dsh-jira-board: reading open tabs failed", error);
              return;
            }
            for (const occurrence of open) {
              if (occurrence?.kind !== TAB_KIND) continue;
              try {
                sidebar.closeIn(occurrence.sessionId, occurrence.tabId);
              } catch (error) {
                console.warn("dsh-jira-board: closing its tab failed", error);
              }
            }
          }, "dsh-jira-board: close own tabs");
        }
      };
    }
  });
})();
