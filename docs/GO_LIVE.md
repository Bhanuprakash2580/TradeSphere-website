# From demo to live website

The site works in demo mode now. These steps connect it to real accounts. **You create the accounts and enter the keys yourself.** Never send keys in chat or save them in these documents.

The accounts should belong to the customer, so that they keep control of their website.

## 1. Collect the facts

Fill in `docs/BUSINESS_BRIEF.md` with the customer. Real films matter most; `docs/DESIGN.md` has a shot list for a phone.

## 2. Supabase: sign-in and database

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/migrations/0001_init.sql`, and run it once.
3. Under **Authentication**, turn off new sign-ups.
4. Under **Authentication > Users**, add the owner. The owner chooses the password.
5. In the SQL Editor, run this with the owner's email:

   ```sql
   insert into private.owners (user_id)
   select id from auth.users where email = 'OWNER EMAIL HERE';
   ```

6. Copy `.env.example` to `.env.local` and fill in the three Supabase lines.

## 3. Cloudinary: films and photos

Create an account at cloudinary.com and fill in the three Cloudinary lines.

## 4. Check it on your computer

Restart the website, sign in at `/admin/login`, then:

- [ ] Upload, replace, reorder, hide and delete a film
- [ ] Add a product with a photo
- [ ] Fill in **Pages and company**, including WhatsApp and the map
- [ ] Send a test inquiry and find it in the dashboard
- [ ] In a private window, `/admin` asks you to sign in

**Do not skip this step.** The dashboard was tested in demo mode, and the database rules in a test database. The connection to real Supabase and Cloudinary accounts has not been tested, because that needs your keys.

The new database starts empty: the sample products and films do not carry over.

## 5. Email alerts (optional)

Create an account at resend.com, verify the company's domain, and fill in the three email lines. Without this, inquiries still arrive in the dashboard.

## 6. Publish

1. Put the project in a private GitHub repository. Check that `.env.local` is not in it.
2. Import it at vercel.com and add the same settings there, with the real web address in `NEXT_PUBLIC_SITE_URL`.
3. Connect the customer's domain.
4. Repeat the checks in step 4 on the live address, and work through "Security checks before launch" in `docs/ARCHITECTURE.md`.
5. Test on a real iPhone and a real Android phone.

## Before you tell anyone about it

- [ ] No sample text, films or products remain
- [ ] Rights are confirmed for every film and photo
- [ ] The privacy page has been checked against the law where the company and its customers are
- [ ] Hosting plans allow business use, and Supabase is on a plan that does not pause and keeps backups
- [ ] The owner has replaced a film without help

## Not included

- **More languages.** The customer needs to choose them and supply or approve translations.
- **Buyer accounts, orders and payments.** That is a trading platform, a much larger project.
