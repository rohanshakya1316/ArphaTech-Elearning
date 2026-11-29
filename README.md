# Login handling for multiple tabs, logout functionality working fine for multiple tabs. 

# Profile Update issue for flooding the data in the form and API flow for updating, need to fix it. 

# Verify OTP popup UI need to be enhanced, also resend OTP code need to be studied. 

# Forget/Reset Password done for unauthorized user, for authorized using change password feature needed

# Teacher Dashboard for Notes completed ===> other dashboard activites are remaining. 

# Admin Dashboard for user management is completed (teacher verification needed) ==> Next starting with the academics sections for admin.

# Dependency management

Use pnpm 10.33.2 (pinned in `package.json`).

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Use `pnpm add <package>` or `pnpm add -D <package>` to add dependencies, and commit
both `package.json` and `pnpm-lock.yaml`. CI installs from the frozen lockfile.

After you push, other   pull the changes and switch to pnpm:
```sh
git pull
npm install -g pnpm@10.33.2
```
For an existing checkout, remove the old dependencies once:
```sh
rm -rf node_modules
pnpm install --frozen-lockfile
```
Then use pnpm for everyday commands:
```sh
pnpm dev
pnpm build
pnpm add <package>
pnpm add -D <package>
```
