alter table plan_products
  add column if not exists features text[] not null default '{}',
  add column if not exists translations jsonb not null default '{}';

insert into plan_products (name, description, features, translations, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, total_slots, badge, active)
select seed.name, seed.description, seed.features, '{}', seed.roi, seed.roi_period, seed.duration, seed.duration_unit,
       seed.min_deposit, seed.max_deposit, seed.total_slots, seed.badge, true
from (values
  ('Starter', '', array['Weekly ROI payouts', 'Email support', 'Basic dashboard', 'Withdraw anytime']::text[], 5, 'weekly', 30, 'days', 500, 4999, 50, 'none'),
  ('Growth', '', array['Weekly ROI payouts', 'Priority 24/7 support', 'Advanced analytics', 'Withdraw anytime', 'Dedicated portfolio manager']::text[], 12, 'weekly', 30, 'days', 5000, 49999, 50, 'featured'),
  ('Elite', '', array['Weekly ROI payouts', 'VIP advisor access', 'Full analytics suite', 'Withdraw anytime', 'Custom strategies', 'Exclusive market insights']::text[], 22, 'weekly', 30, 'days', 50000, 0, 50, 'none')
) as seed(name, description, features, roi, roi_period, duration, duration_unit, min_deposit, max_deposit, total_slots, badge)
where not exists (select 1 from plan_products);
