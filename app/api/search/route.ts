import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q");

    if (!query || query.length < 1) {
      return NextResponse.json([]);
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json({ error: "Missing Supabase env vars" }, { status: 500 });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    // Normalize search query to lowercase
    const searchQuery = `%${query.toLowerCase()}%`;

    // Match ranking must follow the same priority as the SQLite implementation.
    // We use a raw SQL query so we can keep the exact match_priority logic.
    const { data, error } = await supabase.rpc("search_wilayah", {
      q: query.toLowerCase(),
      like_pattern: searchQuery,
    });

    if (error) {
      throw error;
    }

    const results = data as Array<{
      kode: string;
      nama: string;
      province_name: string;
      district_name: string;
      sub_district_name: string;
      match_priority: number;
    }>;


      // Filter results to only include village-level codes (4 parts: XX.XX.XX.XXXX)
      const validResults = results.filter((loc) => {
        const codeParts = loc.kode.split(".");
        return codeParts.length === 4;
      });

      // Format results with hierarchical information and match field
      const formattedResults = validResults.map((loc) => ({
        id: loc.kode,
        display_name: loc.nama,
        province: loc.province_name,
        district: loc.district_name,
        sub_district: loc.sub_district_name,
        full_path: `${loc.province_name}, ${loc.district_name}, ${loc.sub_district_name}, ${loc.nama}`,
        match_field: loc.match_priority === 1 ? 'province' :
                     loc.match_priority === 2 ? 'district' :
                     loc.match_priority === 3 ? 'sub_district' :
                     loc.match_priority === 4 ? 'village' : 'keyword',
      }));

    return NextResponse.json(formattedResults);
  } catch (error) {

    console.error("Search API error:", error);
    return NextResponse.json(
      { error: "Search failed" },
      { status: 500 }
    );
  }
}

