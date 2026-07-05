# Analysis Report: AnuAPIClient Git Integration

## Current Implementation Status

### ✅ What's Already Implemented:

1. **Basic .anu Format System**
   - `anuFormat.ts` - Maps collections to .anu files (JSON-based)
   - `anuFormatter.ts` - Text-based .anu serialization/deserialization
   - File structure: `collection.anu`, `requests/*.request.anu`, `environments/*.env.anu`

2. **GitHub Sync (API-based)**
   - `githubSync.ts` - Direct GitHub API integration for push/pull
   - Uses GitHub Git Database API (blobs, trees, commits, refs)
   - `GitManager.tsx` - UI for managing GitHub connections

3. **Store & State Management**
   - `store.tsx` - Full context-based state management
   - VCS status tracking (`vcsStatus: 'synced' | 'unpushed'`)
   - Branch management (basic `activeBranch`, `branches` arrays)

4. **UI Components**
   - GitManager component with GitHub token/username configuration
   - Collection-level push functionality
   - Status indicators for sync state

### ❌ Critical Gaps Identified:

1. **No Local File System Integration**
   - The app runs in browser but doesn't use File System API
   - No local workspace directory support
   - .anu files exist only in memory/GitHub

2. **Incomplete .anu Format**
   - Two conflicting implementations (JSON vs text-based)
   - Missing proper YAML format as mentioned in the flow document
   - No schema validation

3. **Limited Git Features**
   - No branch switching with data loading
   - No diff viewer
   - No merge conflict resolution
   - No commit history timeline
   - No pull functionality in UI

4. **Missing Core Features from Flow Document**
   - No environment variable resolution in .anu files
   - No pre-request/post-response scripts execution
   - No collection runner
   - No import/export (Postman, curl)

5. **Architecture Issues**
   - GitHub sync only works one-way (push)
   - No conflict detection
   - No offline-first approach

---

## Enhanced Implementation Plan

### Phase 1: Core .anu Format Standardization (Priority: CRITICAL)

**Goal:** Establish a single, robust .anu format that serves as the source of truth

**Tasks:**
1. **Define Official .anu Schema (YAML-based)**
   - Create `anu-schema.json` for validation
   - Standardize on YAML format (not JSON) for better diff/merge
   - Include all fields: method, url, headers, params, body, auth, scripts, assertions, variables

2. **Build Robust YAML Parser**
   - Install `js-yaml` package
   - Create `anuParser.ts` with:
     - `parseAnuFile(content: string): ApiRequest`
     - `serializeToAnu(request: ApiRequest): string`
     - Schema validation with detailed error messages

3. **Environment Variable Support**
   - Implement `{{variable}}` syntax parsing
   - Create `varResolver.ts` enhancements for .anu context
   - Support nested variables and fallbacks

---

### Phase 2: Local File System Integration (Priority: HIGH)

**Goal:** Enable true local-first workflow with optional cloud sync

**Tasks:**
1. **File System API Integration**
   - Use Web File System API (Chrome/Edge) or Node.js fs module
   - Create `localFileSystem.ts`:
     - `openWorkspace(): Promise<DirectoryHandle>`
     - `saveAnuFile(path: string, content: string): Promise<void>`
     - `readAnuFile(path: string): Promise<string>`
     - `watchDirectory(dir: DirectoryHandle): AsyncIterable<FileChange>`

2. **Workspace Management**
   - Create workspace structure:
     ```
     /workspace-name/
       collection.anu
       /requests/
         request-1.request.anu
         request-2.request.anu
       /environments/
         dev.env.anu
         prod.env.anu
     ```

3. **Auto-save & File Watching**
   - Watch for external file changes
   - Auto-save on edit with debounce
   - Conflict detection for external modifications

---

### Phase 3: Enhanced Git Integration (Priority: HIGH)

**Goal:** Full Git workflow with branch management, diff, and merge

**Tasks:**
1. **Git Operations Layer**
   - Install `isomorphic-git` for browser-based Git
   - Create `gitEngine.ts`:
     - `clone(url, path): Promise<void>`
     - `commit(message, files): Promise<string>`
     - `push(remote, branch): Promise<void>`
     - `pull(remote, branch): Promise<void>`
     - `checkout(branch): Promise<void>`
     - `status(): Promise<StatusResult>`
     - `diff(file, sha1, sha2): Promise<DiffResult>`
     - `log(count): Promise<Commit[]>`

2. **Branch Management UI**
   - Branch dropdown in header
   - Create/delete/rename branches
   - Switch branch with data reload
   - Show current branch with indicator

3. **Diff Viewer**
   - Side-by-side diff view
   - Semantic diff (not just text):
     - Highlight URL changes
     - Show header additions/removals
     - Display body modifications clearly
   - Line-by-line highlighting

4. **Merge Conflict Resolver**
   - Detect conflicts on pull
   - Three-way merge UI:
     - Current (ours)
     - Incoming (theirs)
     - Result (merged)
   - Accept/Reject per field

---

### Phase 4: UI Enhancements (Priority: MEDIUM)

**Goal:** Professional-grade API client interface

**Tasks:**
1. **Collection Tree Sidebar**
   - Hierarchical folder structure
   - Drag-and-drop reordering
   - Context menu (rename, delete, duplicate)
   - Search/filter collections

2. **Request Editor Tabs**
   - Multiple open requests
   - Unsaved indicator
   - Quick switch with keyboard shortcuts
   - Tab close with middle-click

3. **Response Panel Enhancements**
   - Syntax highlighting for JSON/XML
   - Response body search
   - Copy response button
   - Save response to file

4. **Environment Manager**
   - Environment dropdown
   - Quick environment switch
   - Environment variable editor
   - Environment inheritance (common → specific)

---

### Phase 5: Advanced Features (Priority: MEDIUM)

**Goal:** Differentiating features that make AnuAPIClient unique

**Tasks:**
1. **Collection Runner**
   - Run all requests in sequence
   - Pass data between requests
   - Stop on failure option
   - Export results (JSON, HTML)

2. **AI-Powered Features**
   - AI request generator from description
   - AI test case generator
   - AI commit message generator
   - Breaking change detection

3. **Import/Export**
   - Import Postman collections
   - Export to Postman format
   - Export as curl commands
   - Export as OpenAPI spec

4. **Documentation Generator**
   - Auto-generate API docs from .anu files
   - Export as HTML/PDF
   - Include examples and responses

---

### Phase 6: Testing & Quality (Priority: HIGH)

**Tasks:**
1. **Unit Tests**
   - .anu parser tests
   - Git operations tests
   - Variable resolution tests

2. **Integration Tests**
   - End-to-end request execution
   - Git sync workflow tests

3. **Performance Optimization**
   - Large collection handling (1000+ requests)
   - Git operations caching
   - Response body streaming

---

## Recommended Tech Stack Additions

```json
{
  "dependencies": {
    "js-yaml": "^4.1.0",           // YAML parsing
    "isomorphic-git": "^1.25.0",   // Browser-based Git
    "@monaco-editor/react": "^4.6.0", // Code editor
    "diff": "^5.1.0",              // Diff generation
    "ajv": "^8.12.0"               // JSON Schema validation
  }
}
```

---

## File Structure Recommendations

```
apps/anu-api-client/
├── src/
│   ├── lib/
│   │   ├── anuFormat.ts          # Enhanced YAML-based format
│   │   ├── anuParser.ts          # NEW: Robust YAML parser
│   │   ├── anuSchema.ts          # NEW: Schema validation
│   │   ├── gitEngine.ts          # NEW: isomorphic-git wrapper
│   │   ├── localFileSystem.ts    # NEW: File System API
│   │   ├── githubSync.ts         # Enhanced with pull/diff
│   │   ├── diffEngine.ts         # NEW: Semantic diff
│   │   ├── varResolver.ts        # Enhanced
│   │   └── assertionEngine.ts    # Existing
│   ├── components/
│   │   ├── GitManager.tsx        # Enhanced
│   │   ├── DiffViewer.tsx        # NEW
│   │   ├── BranchSelector.tsx    # NEW
│   │   ├── ConflictResolver.tsx  # NEW
│   │   ├── CollectionTree.tsx    # Enhanced
│   │   └── ...
│   └── ...
└── ...
```

---

## Immediate Next Steps

1. **Standardize .anu format** - Choose YAML over JSON for better Git compatibility
2. **Add isomorphic-git** - Enable true Git operations in browser
3. **Implement local file system** - Use Web File System API for local-first approach
4. **Build diff viewer** - Critical for Git workflow
5. **Enhance GitManager UI** - Add branch management and pull functionality

Would you like me to proceed with implementing these enhancements? I can start with any specific phase or component you prioritize.