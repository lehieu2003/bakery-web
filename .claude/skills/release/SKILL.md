---
name: release
description: Chuẩn bị bản phát hành production — tạo nhánh release từ dev, bump version, mở PR release vào master. Chỉ chạy khi người dùng yêu cầu release.
disable-model-invocation: true
---

# Release dev → master

`master` = code đang chạy production. Chỉ thay đổi qua PR từ `release/*` (hoặc `hotfix/*`).
PR đồng bộ `master → dev` thường được squash, nên `dev` có cùng code với `master` nhưng không chứa
commit của `master`. Bước 3 bù lại chỗ đó (xem CONTRIBUTING.md, "Release & hotfix").

1. Hỏi người dùng số version mới (SemVer `X.Y.Z`) nếu chưa có. Xem version hiện tại trong `package.json`;
   `vPREV` là tag của bản trước.
2. Tạo nhánh: `git fetch origin --tags && git switch -c release/X.Y.Z origin/dev`.
3. `git merge --no-edit origin/master`. Bình thường không conflict vì code hai nhánh giống nhau. Nếu có
   conflict thì dừng lại và báo người dùng, không tự chọn bên.
4. Bump `"version"` trong `package.json` → commit `chore(release): vX.Y.Z`.
5. `pnpm validate` (đầy đủ) phải xanh.
6. Liệt kê thay đổi bằng các PR đã merge vào `dev` sau `vPREV`:
   `gh pr list --base dev --state merged --search "merged:>$(git log -1 --format=%cI vPREV)" \
     --json number,title --jq '.[] | select(.title | startswith("chore: sync master") | not) | "- \(.title) (#\(.number))"'`
   Gom theo type (feat / fix / khác) rồi đưa vào body PR. Kiểm tra thay đổi thật bằng
   `git diff --stat origin/master..HEAD`. Nêu rõ migration DB cần chạy trên production nếu có
   (`git diff --stat origin/master..HEAD -- prisma/migrations`).
7. `git push -u origin HEAD` rồi `gh pr create --base master --title "chore(release): vX.Y.Z"`.
   Nhắc người dùng ưu tiên merge bằng **merge commit**; squash cũng không hỏng, nhờ bước 3.
8. Khi người dùng báo đã merge: lấy commit mà PR tạo ra (`gh pr view <số> --json mergeCommit`), so
   `git diff origin/master origin/release/X.Y.Z` (phải rỗng), rồi
   `git tag vX.Y.Z <sha> && git push origin vX.Y.Z`. Tag kích hoạt `deploy.yml`; theo dõi run tới khi xong.
9. Mở PR `master → dev`: nhánh `chore/sync-master-vX.Y.Z` từ `origin/dev`, `git merge origin/master`,
   title `chore: sync master into dev after vX.Y.Z`. Mục đích là đưa số version mới về `dev`; squash được.
