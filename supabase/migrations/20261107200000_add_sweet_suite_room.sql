insert into public.rooms (slug, name, description, price_per_night, total_rooms, available_rooms)
values (
  'sweet-suite',
  'Sweet Suite',
  'Comfortable one-bedroom suite with private bathroom, Wi-Fi, and workspace.',
  5000,
  1,
  1
)
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price_per_night = excluded.price_per_night,
  total_rooms = excluded.total_rooms,
  available_rooms = excluded.available_rooms;
